/* 18 Dec: Create item flow, from the designer's mock-ups, in two steps.
   Step 1 Start: describe it and pick a suggested draft, or start blank. Both paths pick the response type.
   Step 2 Write & score: the existing one-page Create Item editor (question, answer options with misconceptions,
   learner supports, Item details and Live item analysis), under the new step row and header band.
   Saving goes to Saved, where the item can be added to a draft assessment or a new one.
   item-bank-switcher.js mounts it on CAP-T12 ?view=create and passes the editor, save and assessment hooks.
   Only the content inside <main> changes; the header and footer stay as they are. */
(function () {
  'use strict';
  const KEY = 'capItemFlowDraftV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = (p, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    back: '<path d="m15 18-6-6 6-6"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13H8"/><path d="M16 17H8"/><path d="M16 9H8"/>'
  };
  const TYPES = [
    ['mc', 'Multiple choice', 'One correct answer from options'], ['ms', 'Multiple select', 'More than one correct answer'],
    ['short', 'Short answer', 'Learner types a word or number'], ['fraction', 'Fraction input', 'Learner enters a fraction'],
    ['drag', 'Drag and drop', 'Place items on a number line or diagram'], ['written', 'Written response', 'Longer answer that you score']
  ];
  const LABEL = Object.fromEntries(TYPES.map(t => [t[0], t[1]]));
  const meta = parts => parts.filter(Boolean).map(p => `<span>${p}</span>`).join('');
  const shortText = (t, n) => { const w = String(t).trim().split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : String(t).trim(); };
  const pts = n => `${n} ${n === 1 ? 'point' : 'points'}`;

  /* Suggested drafts. For the number-line intent these are the designer's three; a type filter asks for three of that type. */
  const NL = {
    mc: [{title: 'Point P on a number line', stem: 'Which fraction does point P show on a number line split into 4 equal parts from 0 to 1?', options: ['1/4', '3/8', '3/4', '4/3'], correct: 2, mis: ['Counts tick marks from the wrong end.', '', '', 'Swaps the numerator and denominator.']},
      {title: 'Halfway between 0 and 1', stem: 'Which point is halfway between 0 and 1 on a number line split into 4 equal parts?', options: ['1/4', '2/4', '3/4', '4/4'], correct: 1, mis: ['', '', '', '']},
      {title: 'Count the parts', stem: 'A number line from 0 to 1 is split into 8 equal parts. Point Q is on the 6th mark. Which fraction is Q?', options: ['6/8', '8/6', '1/6', '2/8'], correct: 0, mis: ['', 'Swaps the numerator and denominator.', '', 'Counts back from 1.']}],
    ms: [{title: 'Fractions equal to 3/4', stem: 'Point P is at 3/4 on the number line. Which fractions name the same point? Pick all that apply.', options: ['6/8', '3/8', '9/12', '4/3'], correct: 0, mis: ['', '', '', '']}],
    short: [{title: 'Name point P', stem: 'Point P is on the 3rd mark of a number line from 0 to 1 split into 4 equal parts. Write the fraction for P.'}],
    fraction: [{title: 'Enter the fraction for P', stem: 'Enter the fraction that point P shows on the number line from 0 to 1 split into 4 equal parts.'}],
    drag: [{title: 'Place 3/4 on a number line', stem: 'Drag 3/4 to its place on the number line.'}],
    written: [{title: 'Explain where 3/4 goes', stem: 'Explain how you know where 3/4 goes on the number line.'}]
  };
  function draftsFor(intent, type) {
    const t = String(intent || '').trim().replace(/[.?!]+$/, ''), nl = !t || /fraction|number line|point|3\/4/i.test(t);
    if (nl) {
      if (type === 'any') return [{type: 'mc', p: 1, ...NL.mc[0]}, {type: 'drag', p: 1, ...NL.drag[0]}, {type: 'written', p: 2, ...NL.written[0]}];
      const list = NL[type] || [];
      return (type === 'mc' ? list : list.slice(0, 1)).map(d => ({type, p: type === 'written' ? 2 : 1, ...d}));
    }
    const lc = t.charAt(0).toLowerCase() + t.slice(1), title = shortText(t, 6);
    const make = (ty, stem) => ({type: ty, p: ty === 'written' ? 2 : 1, title, stem});
    const by = {mc: `Which of these shows how to ${lc}?`, ms: `Which of these show how to ${lc}? Pick all that apply.`, short: `${t}. Write your answer.`, fraction: `${t}. Enter your answer as a fraction.`, drag: `${t}. Drag each answer to its place.`, written: `Explain how you would ${lc}.`};
    return type === 'any' ? [make('mc', by.mc), make('short', by.short), make('written', by.written)] : [make(type, by[type])];
  }

  function mount(main, hooks) {
    const standards = hooks.standards || [];
    const matchStd = intent => {
      if (/fraction|number line|point/i.test(intent)) return {code: '6.NS.C.6', dok: 1, why: 'a rational number as a point on a number line'};
      const words = String(intent).toLowerCase().split(/\W+/).filter(w => w.length > 3);
      let best = null, score = 0;
      for (const [code, d] of standards) { const n = words.filter(w => d.toLowerCase().includes(w)).length; if (n > score) { score = n; best = {code, dok: 1, why: d.charAt(0).toLowerCase() + d.slice(1).replace(/\.$/, '')}; } }
      return best;
    };
    let S = null; try { S = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch {}
    if (!S || S.v !== 2) S = {v: 2, step: 'start', mode: 'drafts', intent: 'Find a fraction from a point on a number line', dtype: 'any', pick: 0, type: 'mc', std: undefined, changeStd: false, target: 0, saved: null};
    if (S.std === undefined) S.std = matchStd(S.intent);
    const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
    const clear = () => { try { sessionStorage.removeItem(KEY); } catch {} };
    /* item-author-page keeps the older Item Bank scripts out of this page. */
    const root = document.createElement('div');
    root.className = 'page item-author-page icf-page';
    main.replaceChildren(root);
    document.title = 'Teacher · Create item';

    const stepRow = (n, name, left, right) => `<nav class="icf-top" aria-label="Create item steps">
      <button type="button" class="btn btn-ghost icf-back" data-icf="back">${svg(I.back)}${left}</button>
      <p class="icf-step text-body-base text-muted-foreground"><span>Step ${n} of 2</span><span class="icf-sep"></span><span>${name}</span><span class="icf-dots" aria-hidden="true">${[1, 2].map(k => `<i class="${k === n ? 'is-on' : k < n ? 'is-done' : ''}"></i>`).join('')}</span></p>
      ${right}</nav>`;
    const band = (kicker, title, sub, extra = '') => `<header class="icf-band"><p class="icf-kicker text-body-small font-semibold">${kicker}</p><h1 class="text-heading font-semibold" id="icf-title" tabindex="-1">${title}</h1>${sub ? `<p class="icf-sub text-body-base text-muted-foreground">${sub}</p>` : ''}${extra}</header>`;
    const card = (head, body, foot) => `<section class="card icf-card" aria-labelledby="icf-title">${head}<div class="icf-body">${body}</div><div class="icf-foot">${foot}</div></section>`;
    const cta = (label, attr, arrow = true) => `<button type="button" class="btn btn-lg btn-pill icf-cta" ${attr}>${label}${arrow ? svg(I.arrow) : ''}</button>`;
    const chips = std => `<div class="icf-chips"><span class="badge badge-outline">Grade 6</span><span class="badge badge-outline">Mathematics</span>${std ? `<span class="badge badge-theme-light">${svg(I.check)}${esc(std.code)}<span class="icf-sep"></span>DOK ${std.dok}</span>` : ''}</div>`;

    function startView() {
      const drafts = S.mode === 'drafts';
      const toggle = `<div class="tabs-list tabs-list-segmented icf-toggle" role="group" aria-label="How to start"><button type="button" class="tab" data-icf-mode="drafts" aria-pressed="${drafts}">Describe it, get drafts</button><button type="button" class="tab" data-icf-mode="blank" aria-pressed="${!drafts}">Start blank</button></div>`;
      let body, foot;
      if (drafts) {
        const list = draftsFor(S.intent, S.dtype);
        if (S.pick >= list.length) S.pick = 0;
        const stdPick = S.changeStd ? `<div class="field icf-stdpick"><label class="label" for="icf-std-select">Standard</label><select class="select" id="icf-std-select" data-icf-std>${standards.map(([c, d]) => `<option value="${esc(c)}"${S.std && S.std.code === c ? ' selected' : ''}>${esc(c)}: ${esc(shortText(d, 10))}</option>`).join('')}</select></div>` : '';
        const typeRow = `<div class="icf-typerow" role="group" aria-labelledby="icf-type-label"><span class="text-body-base text-muted-foreground" id="icf-type-label">Response type</span><div class="icf-pills">${[['any', 'Any type'], ...TYPES].map(([k, n]) => `<button type="button" class="btn btn-sm btn-pill${S.dtype === k ? '' : ' btn-outline'}" data-icf-dtype="${k}" aria-pressed="${S.dtype === k}">${n}</button>`).join('')}</div></div>`;
        body = `${toggle}
          <form class="search search-bar icf-intent" role="search" data-icf-intent-form><label class="sr-only" for="icf-intent">What should learners show?</label>${svg(I.bulb, 'search-icon')}<input class="input search-input" id="icf-intent" type="text" value="${esc(S.intent)}" placeholder="Describe what learners should show" autocomplete="off"></form>
          ${chips(S.std)}
          <p class="text-body-base text-muted-foreground icf-matched">${S.std ? `Matched from your words: ${esc(S.std.why)}.` : 'No standard matched yet.'} <button type="button" class="btn btn-link icf-inline-link" data-icf="change-std">Change</button></p>${stdPick}
          ${typeRow}
          <div class="icf-sechead"><h2 class="text-body-base font-semibold">Suggested drafts</h2><p class="text-body-base text-muted-foreground">Check every draft before you save it</p></div>
          <div class="icf-choices" role="radiogroup" aria-label="Suggested drafts">${list.map((d, i) => `<label class="icf-choice${S.pick === i ? ' is-on' : ''}"><input class="radio" type="radio" name="icf-draft" value="${i}" data-icf-pick${S.pick === i ? ' checked' : ''}><span class="icf-choice-copy"><span class="text-body-base text-muted-foreground icf-meta">${meta([LABEL[d.type], pts(d.p), d.type === 'written' ? 'you score it' : ''])}</span><span class="text-body-base font-semibold">${esc(d.stem)}</span></span></label>`).join('')}</div>`;
        foot = `${cta('Edit this draft', 'data-icf="edit-draft"')}<button type="button" class="btn btn-link icf-quiet" data-icf-mode="blank">Start from a blank item</button>`;
      } else {
        body = `${toggle}${chips(null)}
          <div class="icf-choices icf-grid" role="radiogroup" aria-label="Response type">${TYPES.map(([k, n, d]) => `<label class="icf-choice${S.type === k ? ' is-on' : ''}"><input class="radio" type="radio" name="icf-type" value="${k}" data-icf-type${S.type === k ? ' checked' : ''}><span class="icf-choice-copy"><span class="text-body-base font-semibold">${n}</span><span class="text-body-base text-muted-foreground">${d}</span></span></label>`).join('')}</div>`;
        foot = `${cta('Write the question', 'data-icf="write-blank"')}<a class="btn btn-link icf-quiet" href="${esc(hooks.libraryUrl)}">Copy an item from the Item Library instead</a>`;
      }
      return stepRow(1, 'Start', 'Item Library', `<button type="button" class="btn btn-ghost icf-right" data-icf="cancel">Cancel</button>`) +
        card(band('Create item', drafts ? 'What should learners show?' : 'How will learners answer?', drafts ? 'Describe it in your own words. We suggest drafts you can edit.' : 'Pick a response type. You can change it while you write.'), body, foot) +
        `<p class="icf-note text-body-base text-muted-foreground">Saves to My Items. Only you can edit it.</p>`;
    }

    function savedView() {
      const x = S.saved, targets = (hooks.targets ? hooks.targets() : []).slice(0, 3);
      const rows = [...targets.map((t, i) => ({i, icon: I.doc, name: t.title, sub: meta(['Draft', t.grade ? `Grade ${esc(t.grade)}` : '', `${t.count} ${t.count === 1 ? 'item' : 'items'}`])})), {i: 'new', icon: I.plus, name: 'New assessment', sub: 'Opens Assessment Builder with this item'}];
      if (!rows.some(r => String(r.i) === String(S.target))) S.target = rows[0].i;
      const pick = rows.find(r => String(r.i) === String(S.target));
      const body = `<div class="icf-sechead is-stacked"><h2 class="text-body-base font-semibold">Next, put it to use</h2><p class="text-body-base text-muted-foreground">Add it to a draft assessment, or start a new one with this item.</p></div>
        <div class="icf-rows icf-targets" role="radiogroup" aria-label="Put it to use">${rows.map(r => `<label class="icf-row icf-target"><span class="icf-row-icon" aria-hidden="true">${svg(r.icon)}</span><span class="icf-row-copy"><span class="text-body-base font-semibold">${esc(r.name)}</span><span class="text-body-base text-muted-foreground icf-meta">${r.sub}</span></span><input class="radio" type="radio" name="icf-target" value="${r.i}" data-icf-target${String(r.i) === String(S.target) ? ' checked' : ''}></label>`).join('')}</div>`;
      const foot = `${cta(pick.i === 'new' ? 'Start a new assessment' : `Add to ${esc(pick.name)}`, 'data-icf="use"', false)}
        <div class="icf-links"><button type="button" class="btn btn-link icf-quiet" data-icf="another">Create another item</button><a class="btn btn-link icf-quiet" href="${esc(hooks.mineUrl(x.id))}">Back to Item Library</a></div>`;
      return `<div class="icf-top is-empty" aria-hidden="true"></div>` + card(band('Saved', `${esc(x.title)} is in My Items`, `<span class="icf-meta">${meta(['Grade 6', 'Mathematics', esc(x.std || ''), pts(x.points)])}</span>`, `<span class="icf-done" aria-hidden="true">${svg(I.check)}</span>`), body, foot);
    }

    function draw(focusSel) {
      const y = scrollY;
      root.innerHTML = S.step === 'saved' ? savedView() : startView();
      persist();
      const el = focusSel && root.querySelector(focusSel);
      if (el) { el.focus({preventScroll: true}); scrollTo(0, y); } else { scrollTo(0, 0); root.querySelector('#icf-title')?.focus({preventScroll: true}); }
    }

    /* Step 2: hand a draft to the one-page editor, under the new step row and band. */
    function openEditor(src) {
      const type = src.type, opts = src.options || ['', '', '', ''], title = src.title || 'New item', std = S.std;
      const draft = {type: 'Multiple choice', stem: src.stem || '', options: opts, correct: src.correct ?? null, standard: std ? std.code : '', dok: String(std ? std.dok : 2), points: String(src.p || 1),
        mis: src.mis || ['', '', '', ''], editing: [false, false, false, false], components: [], supports: {language: {on: false, text: '', words: ''}, visual: {on: false}, read: {on: false}, hint: {on: false, text: ''}, extension: {on: false, text: ''}}, suggest: '', undoStem: '', editId: null};
      const note = type === 'mc' ? '' : `<p class="icf-typenote text-body-small text-muted-foreground">${LABEL[type]} items aren't in this prototype's editor yet, so this one opens as multiple choice.</p>`;
      const head = stepRow(2, 'Write &amp; score', 'Back', `<button type="button" class="btn btn-ghost icf-right" data-icf="cancel">Cancel</button>`) +
        `<div class="icf-band icf-band-wide"><p class="icf-kicker text-body-small font-semibold">Write &amp; score</p><h1 class="text-heading font-semibold" id="create-item-title" tabindex="-1">${esc(title)}</h1><p class="icf-sub text-body-base text-muted-foreground icf-meta">${meta(['Multiple choice', 'Grade 6', 'Mathematics', std ? esc(std.code) : ''])}</p><span class="icf-status text-body-base"><i class="${src.stem ? '' : 'is-off'}"></i>${src.stem ? 'Draft<span class="text-muted-foreground icf-status-time">from your description</span>' : 'Not saved yet'}</span>${note}</div>`;
      S.step = 'write'; S.src = src; persist();
      hooks.edit({draft, head,
        bind: page => {
          page.addEventListener('click', e => {
            const b = e.target.closest('[data-icf]'); if (!b) return;
            if (b.dataset.icf === 'back') { S.step = 'start'; persist(); mount(main, hooks); }
            if (b.dataset.icf === 'cancel') { clear(); location.assign(hooks.libraryUrl); }
          });
          page.querySelectorAll('.item-author-actions .btn').forEach(btn => btn.classList.add('btn-pill'));
          requestAnimationFrame(() => page.querySelector('#create-item-title')?.focus({preventScroll: true}));
        },
        saved: item => { S.step = 'saved'; S.saved = {id: item.id, title: title !== 'New item' ? title : shortText(item.stem || 'Your item', 6), std: item.std || item.standard || '', points: Number(item.marks || item.points || 1)}; S.savedRaw = item; S.target = 0; persist(); mount(main, hooks); }});
    }

    root.addEventListener('click', e => {
      const t = e.target.closest('button, [data-icf-pick], [data-icf-type], [data-icf-target]');
      if (!t || !root.contains(t)) return;
      const d = t.dataset;
      if (d.icfMode) { S.mode = d.icfMode; draw(`[data-icf-mode="${S.mode}"]`); return; }
      if (d.icfDtype) { S.dtype = d.icfDtype; S.pick = 0; draw(`[data-icf-dtype="${S.dtype}"]`); return; }
      if (t.matches('[data-icf-pick]')) { S.pick = +t.value; draw(`[data-icf-pick][value="${S.pick}"]`); return; }
      if (t.matches('[data-icf-type]')) { S.type = t.value; draw(`[data-icf-type][value="${S.type}"]`); return; }
      if (t.matches('[data-icf-target]')) { S.target = t.value === 'new' ? 'new' : +t.value; draw(`[data-icf-target][value="${S.target}"]`); return; }
      switch (d.icf) {
        case 'back': location.assign(hooks.libraryUrl); return;
        case 'cancel': clear(); location.assign(hooks.libraryUrl); return;
        case 'change-std': S.changeStd = !S.changeStd; draw(S.changeStd ? '#icf-std-select' : '[data-icf="change-std"]'); return;
        case 'edit-draft': openEditor(draftsFor(S.intent, S.dtype)[S.pick]); return;
        case 'write-blank': openEditor({type: S.type, p: S.type === 'written' ? 2 : 1}); return;
        case 'use': { const item = S.savedRaw; clear(); if (S.target === 'new') hooks.newAssessment(item); else { hooks.addTo(item, S.target); location.assign(hooks.mineUrl(item.id)); } return; }
        case 'another': S = {...S, step: 'start', saved: null, savedRaw: null, target: 0}; draw(); return;
      }
    });
    root.addEventListener('input', e => { if (e.target.id === 'icf-intent') { S.intent = e.target.value; persist(); } });
    root.addEventListener('change', e => {
      const t = e.target;
      if ('icfStd' in t.dataset) { const hit = standards.find(s => s[0] === t.value); S.std = hit ? {code: hit[0], dok: 1, why: hit[1].charAt(0).toLowerCase() + hit[1].slice(1).replace(/\.$/, '')} : null; S.changeStd = false; draw('[data-icf="change-std"]'); return; }
      if (t.id === 'icf-intent') { S.std = matchStd(S.intent); S.pick = 0; draw('#icf-intent'); }
    });
    root.addEventListener('submit', e => { if (e.target.matches('[data-icf-intent-form]')) { e.preventDefault(); S.std = matchStd(S.intent); S.pick = 0; draw('#icf-intent'); } });

    if (S.step === 'write' && S.src) openEditor(S.src);
    else { if (S.step === 'write') S.step = 'start'; draw(); }
  }

  window.capItemFlow = {mount};
})();
