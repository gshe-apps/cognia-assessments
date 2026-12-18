/* 18 Dec: Create item, from the designer's second set of mock-ups. Two steps, then Item saved.
   Step 1 Set up your item: intent, grade, subject, standard (matched to the intent), response type,
   points, scoring, DOK and learner options.
   Step 2 Write the question: the setup in a band, then the one-page editor (question, answer options with
   misconceptions, learner supports) and Live item analysis, with Save item under the analysis.
   Item saved: add the item to a draft assessment (same-standard drafts first) or start a new one.
   item-bank-switcher.js mounts it on CAP-T12 ?view=create and passes the editor, save and assessment hooks.
   Only the content inside <main> changes; the header and footer stay as they are. */
(function () {
  'use strict';
  const KEY = 'capItemFlowDraftV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = (p, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    back: '<path d="m12 19-7-7 7-7M19 12H5"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13H8"/><path d="M16 17H8"/><path d="M16 9H8"/>'
  };
  const TYPES = [['mc', 'Multiple choice', 'One answer'], ['ms', 'Multiple select', 'Several answers'], ['short', 'Short answer', 'Word or number'],
    ['fraction', 'Fraction input', 'Enters a fraction'], ['drag', 'Drag and drop', 'Line or diagram'], ['written', 'Written response', 'You score it']];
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
    let S = null; try { S = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch {}
    if (!S || S.v !== 3) S = {v: 3, step: 'setup', intent: '', grade: '5', subject: 'Maths', std: '', stdAuto: true, type: 'mc', points: 1, rule: 'all', dok: '2', opts: {shuffle: true, read: true, calc: false}, target: 0, saved: null};
    const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
    const clear = () => { try { sessionStorage.removeItem(KEY); } catch {} };
    const subjectName = v => (SUBJECTS.find(s => s[0] === v) || SUBJECTS[0])[1];
    /* item-author-page keeps the older Item Bank scripts out of this page. */
    const root = document.createElement('div');
    root.className = 'page item-author-page icf-page';
    main.replaceChildren(root);
    document.title = 'Teacher · Create item';

    /* Page heading: the back arrow (the same ghost icon button as the other pages), the title and the two steps. */
    const heading = (title, n) => `<header class="icf-heading"><div class="icf-heading-title"><button type="button" class="btn btn-ghost btn-icon" data-icf="back" aria-label="${n === 2 ? 'Back to set up' : 'Back to items'}">${svg(I.back)}</button><h1 class="text-heading font-semibold" id="icf-title" tabindex="-1">${title}</h1></div>
      <ol class="icf-steps" aria-label="Create item steps">${[[1, 'Set up'], [2, 'Write the question']].map(([k, name]) => `<li class="icf-steppill${k === n ? ' is-on' : k < n ? ' is-done' : ''}"${k === n ? ' aria-current="step"' : ''}><span class="icf-stepnum" aria-hidden="true">${k < n ? svg(I.check) : k}</span><span class="text-body-base">${name}</span>${k < n ? '<span class="sr-only">, done</span>' : ''}</li>`).join('<li class="icf-stepline" aria-hidden="true"></li>')}</ol></header>`;
    const setupPills = extra => `<span class="icf-setuppill text-body-base font-semibold">${LABEL[S.type]}</span><span class="icf-setuppill text-body-base icf-meta">${meta([`Grade ${S.grade}`, subjectName(S.subject)])}</span>${S.std ? `<span class="icf-setuppill text-body-base">${esc(S.std)}</span>` : ''}<span class="icf-setuppill text-body-base icf-meta">${meta([`DOK ${S.dok}`, pts(S.points)])}</span>${extra || ''}`;

    function setupView() {
      const stds = forGrade(S.grade, S.subject);
      if (S.std && !stds.some(s => s[0] === S.std)) S.std = '';
      const matched = S.stdAuto && S.std && S.intent.trim();
      const body = `<section class="icf-sec" aria-labelledby="icf-intent-label">
          <div class="icf-sechead"><label class="text-body-base font-semibold" id="icf-intent-label" for="icf-intent">What should this item check?</label><p class="text-body-base text-muted-foreground">We use this to suggest a standard and check your question</p></div>
          <textarea class="textarea icf-intent" id="icf-intent" rows="3" placeholder="For example: Can learners add two fractions with unlike denominators in a real-life word problem?">${esc(S.intent)}</textarea>
          <div class="icf-fields">
            <div class="field"><label class="label icf-flabel" for="icf-grade">Grade</label><select class="select" id="icf-grade" data-icf-set="grade">${['4', '5', '6', '7', '8'].map(g => `<option value="${g}"${S.grade === g ? ' selected' : ''}>Grade ${g}</option>`).join('')}</select></div>
            <div class="field"><label class="label icf-flabel" for="icf-subject">Subject</label><select class="select" id="icf-subject" data-icf-set="subject">${SUBJECTS.map(([v, n]) => `<option value="${v}"${S.subject === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
            <div class="field"><label class="label icf-flabel" for="icf-std">Standard${matched ? '<span class="icf-match text-body-small text-muted-foreground"><i aria-hidden="true"></i>Matches your intent</span>' : ''}</label><select class="select" id="icf-std" data-icf-set="std"><option value="">${stds.length ? 'Choose a standard' : 'No standards for this grade yet'}</option>${stds.map(([c, d]) => `<option value="${esc(c)}"${S.std === c ? ' selected' : ''}>${esc(c)} ${esc(shortText(d, 9))}</option>`).join('')}</select></div>
          </div></section>
        <section class="icf-sec" aria-labelledby="icf-type-label"><h2 class="text-body-base font-semibold" id="icf-type-label">How will learners answer?</h2>
          <div class="icf-types" role="radiogroup" aria-labelledby="icf-type-label">${TYPES.map(([k, n, d]) => `<label class="icf-type${S.type === k ? ' is-on' : ''}"><input class="radio" type="radio" name="icf-type" value="${k}" data-icf-type${S.type === k ? ' checked' : ''}><span class="text-body-base font-semibold">${n}</span><span class="text-body-small text-muted-foreground icf-type-hint">${d}</span></label>`).join('')}</div></section>
        <section class="icf-sec icf-scorerow" aria-label="Scoring and options">
          <div class="field"><span class="label icf-flabel" id="icf-points-label">Points</span><div class="icf-stepper" role="group" aria-labelledby="icf-points-label"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-icf="points-down" aria-label="Fewer points"${S.points <= 1 ? ' disabled' : ''}>${svg(I.minus)}</button><output class="text-body-base font-semibold" aria-live="polite">${S.points}</output><button type="button" class="btn btn-ghost btn-icon btn-sm" data-icf="points-up" aria-label="More points"${S.points >= 10 ? ' disabled' : ''}>${svg(I.plus)}</button></div></div>
          <div class="field"><span class="label icf-flabel" id="icf-rule-label">Scoring</span><div class="tabs-list tabs-list-segmented" role="group" aria-labelledby="icf-rule-label"><button type="button" class="tab" data-icf-rule="all" aria-pressed="${S.rule === 'all'}">All or nothing</button><button type="button" class="tab" data-icf-rule="partial" aria-pressed="${S.rule === 'partial'}">Partial</button></div></div>
          <div class="field"><label class="label icf-flabel" for="icf-dok">DOK</label><select class="select" id="icf-dok" data-icf-set="dok">${['1', '2', '3', '4'].map(n => `<option value="${n}"${S.dok === n ? ' selected' : ''}>DOK ${n}</option>`).join('')}</select></div>
          <div class="field"><span class="label icf-flabel" id="icf-opts-label">Options</span><div class="icf-opts" role="group" aria-labelledby="icf-opts-label">${OPTS.map(([k, n]) => `<button type="button" class="btn btn-sm btn-pill${S.opts[k] ? '' : ' btn-outline'}" data-icf-opt="${k}" aria-pressed="${!!S.opts[k]}">${svg(S.opts[k] ? I.check : I.plus)}${n}</button>`).join('')}</div></div>
        </section>`;
      return heading('Set up your item', 1) + `<section class="card icf-card" aria-labelledby="icf-title"><div class="icf-body">${body}</div>
        <div class="icf-foot"><a class="btn btn-link icf-quiet" href="${esc(hooks.libraryUrl)}">Copy an item from the Item Library instead</a><button type="button" class="btn btn-lg btn-pill" data-icf="write">Write the question${svg(I.arrow)}</button></div></section>`;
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
      return `<header class="icf-heading"><div class="icf-heading-title"><button type="button" class="btn btn-ghost btn-icon" data-icf="library" aria-label="Back to items">${svg(I.back)}</button><h1 class="text-heading font-semibold" id="icf-title" tabindex="-1">Item saved</h1></div>
        <ol class="icf-steps" aria-label="Create item steps">${['Set up', 'Write the question'].map(name => `<li class="icf-steppill is-done"><span class="icf-stepnum" aria-hidden="true">${svg(I.check)}</span><span class="text-body-base">${name}</span><span class="sr-only">, done</span></li>`).join('<li class="icf-stepline" aria-hidden="true"></li>')}</ol></header>
        ${band}<section class="card icf-card" aria-labelledby="icf-use-title"><div class="icf-body is-padded">${body}</div>
        <div class="icf-foot"><div class="icf-links"><button type="button" class="btn btn-link icf-quiet" data-icf="another">Create another item</button><a class="btn btn-link icf-quiet" href="${esc(hooks.mineUrl(x.id))}">Back to Item Library</a></div><button type="button" class="btn btn-lg btn-pill" data-icf="use">${pick.i === 'new' ? 'Start a new assessment' : `Add to ${esc(pick.name)}`}${svg(I.arrow)}</button></div></section>`;
    }

    function draw(focusSel) {
      const y = scrollY;
      root.innerHTML = `<div class="icf-inner">${S.step === 'saved' ? savedView() : setupView()}</div>`;
      persist();
      const el = focusSel && root.querySelector(focusSel);
      if (el) { el.focus({preventScroll: true}); scrollTo(0, y); } else { scrollTo(0, 0); root.querySelector('#icf-title')?.focus({preventScroll: true}); }
    }

    /* Step 2: the one-page editor, with the setup carried over. */
    function openEditor() {
      const draft = {type: 'Multiple choice', stem: '', options: ['', '', '', ''], correct: null, standard: S.std, dok: S.dok, points: String(S.points), mis: ['', '', '', ''], editing: [false, false, false, false], components: [],
        supports: {language: {on: false, text: '', words: ''}, visual: {on: false}, read: {on: !!S.opts.read}, hint: {on: false, text: ''}, extension: {on: false, text: ''}}, suggest: '', undoStem: '', editId: null};
      const note = S.type === 'mc' ? '' : `<p class="text-body-small text-muted-foreground icf-typenote">${LABEL[S.type]} items aren't in this prototype's editor yet, so this one opens as multiple choice.</p>`;
      const head = heading('Write the question', 2) + `<section class="icf-setupband" aria-label="Item setup"><div class="icf-setuppills">${setupPills(`<button type="button" class="btn btn-link icf-inline-link" data-icf="edit-setup">Edit setup</button>`)}</div>
        ${S.intent.trim() ? `<p class="text-body-base icf-intentline"><strong class="font-semibold">Intent:</strong> ${esc(S.intent.trim())}</p>` : ''}${note}</section>`;
      S.step = 'write'; persist();
      let page = null, lastScore = null;
      hooks.edit({draft, head, grade: S.grade, subject: S.subject,
        bind: p => {
          page = p;
          p.classList.add('icf-write');
          /* Read the analysis score as the form is submitted, before the editor closes. */
          p.addEventListener('submit', () => { lastScore = (p.querySelector('.uc-iq-live')?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/); }, true);
          p.addEventListener('click', e => {
            const b = e.target.closest('[data-icf]'); if (!b) return;
            if (b.dataset.icf === 'back' || b.dataset.icf === 'edit-setup') { S.step = 'setup'; persist(); mount(main, hooks); }
          });
          /* Save sits under the analysis, as in the mock-up. */
          const live = p.querySelector('.uc-iq-live'), actions = p.querySelector('.item-author-actions'), save = actions?.querySelector('[type="submit"]');
          if (live && save) {
            const foot = document.createElement('div');
            foot.className = 'icf-livefoot';
            save.classList.add('btn-pill', 'icf-cta');
            const add = document.createElement('button');
            add.type = 'submit'; add.setAttribute('form', 'bank-item-composer'); add.className = 'btn btn-link icf-quiet'; add.textContent = 'Save and add to an assessment';
            foot.append(save, add);
            (live.querySelector(':scope > .card-content') || live).append(foot);
            actions.hidden = true;
          }
          requestAnimationFrame(() => p.querySelector('#icf-title')?.focus({preventScroll: true}));
        },
        saved: item => {
          const score = lastScore || (page?.querySelector('.uc-iq-live')?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
          S.step = 'saved';
          S.saved = {id: item.id, title: shortText(item.stem || 'Your item', 7), std: item.std || item.standard || S.std, checks: score ? `${score[1]} of ${score[2]} checks passed` : ''};
          S.savedRaw = item; S.target = null; persist(); mount(main, hooks);
        }});
    }

    root.addEventListener('click', e => {
      const t = e.target.closest('button, [data-icf-type], [data-icf-target]');
      if (!t || !root.contains(t)) return;
      const d = t.dataset;
      if (t.matches('[data-icf-type]')) { S.type = t.value; draw(`[data-icf-type][value="${S.type}"]`); return; }
      if (t.matches('[data-icf-target]')) { S.target = t.value === 'new' ? 'new' : +t.value; draw(`[data-icf-target][value="${S.target}"]`); return; }
      if (d.icfRule) { S.rule = d.icfRule; draw(`[data-icf-rule="${S.rule}"]`); return; }
      if (d.icfOpt) { S.opts[d.icfOpt] = !S.opts[d.icfOpt]; draw(`[data-icf-opt="${d.icfOpt}"]`); return; }
      switch (d.icf) {
        case 'back': clear(); location.assign(hooks.libraryUrl); return;
        case 'library': { const id = S.saved && S.saved.id; clear(); location.assign(id ? hooks.mineUrl(id) : hooks.libraryUrl); return; }
        case 'points-down': S.points = Math.max(1, S.points - 1); draw(S.points > 1 ? '[data-icf="points-down"]' : '[data-icf="points-up"]'); return;
        case 'points-up': S.points = Math.min(10, S.points + 1); draw(S.points < 10 ? '[data-icf="points-up"]' : '[data-icf="points-down"]'); return;
        case 'write': openEditor(); return;
        case 'use': { const item = S.savedRaw; clear(); if (S.target === 'new') hooks.newAssessment(item); else { hooks.addTo(item, S.target); location.assign(hooks.mineUrl(item.id)); } return; }
        case 'another': S = {...S, step: 'setup', intent: '', std: '', stdAuto: true, saved: null, savedRaw: null, target: 0}; draw('#icf-intent'); return;
      }
    });
    /* Suggest a standard from the intent once the person pauses typing. */
    let timer = 0;
    root.addEventListener('input', e => {
      if (e.target.id !== 'icf-intent') return;
      S.intent = e.target.value; persist();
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
    root.addEventListener('change', e => {
      const k = e.target.dataset.icfSet; if (!k) return;
      S[k] = e.target.value;
      if (k === 'std') S.stdAuto = false;
      if (k === 'grade' || k === 'subject') { S.std = matchStd(S.intent, S.grade, S.subject); S.stdAuto = true; }
      draw('#' + e.target.id);
    });

    if (S.step === 'write') openEditor();
    else draw();
  }

  window.capItemFlow = {mount};
})();
