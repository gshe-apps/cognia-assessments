/* 18 Dec: Test preview booklet, from the designer's mock-ups (test-preview-1-overview, -2-settings, -3-items).
   reference-journey.js still owns the booklet, its page-turn animation and its events; for the library preview
   (Assessment Builder → Preview test) it asks this file for the pages of each view. Every view is a two-page
   spread. The mock-ups' navy surfaces use the light accent-100 here, as the designer asked. */
(function () {
  'use strict';
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    repeat: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.46-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.97a4 4 0 0 1 3.3 1.7l5.46 8.6a4 4 0 0 0 3.3 1.7H22"/>',
    list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
    pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    prev: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>'
  };
  const STD_NAMES = {
    '5.MD.B.2': 'Line plots with fractions of a unit', '5.NF.A.1': 'Fractions with unlike denominators', '5.NF.A.2': 'Fraction word problems',
    '5.NF.B.4': 'Multiplying fractions', '5.MD.C.5': 'Volume of rectangular prisms', '4.NF.A.1': 'Equivalent fractions', '4.NF.A.2': 'Comparing fractions',
    '6.EE.A.2': 'Writing and evaluating expressions', '6.NS.A.1': 'Dividing fractions', '6.RP.A.3': 'Ratio and rate problems', '6.NS.C.6': 'Number lines and coordinates'
  };
  const chip = (d, cls = '') => `<span class="bv2-chip${cls}" aria-hidden="true">${svg(d)}</span>`;
  const meta = parts => parts.filter(Boolean).map(p => `<span>${p}</span>`).join('');
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const kind = q => q.displayType || ({'Text entry': 'Short answer', 'Extended text': 'Extended response', 'Choice': 'Multiple choice'}[q.type] || q.type || 'Multiple choice');
  const dokOf = q => Number(q.dok || window.capItemIntent?.qDok?.(q) || 1);
  const auto = q => /choice|select|fraction/i.test(kind(q));
  const foot = (label, n, extra = '') => `<footer class="bv2-foot">${extra || `<span class="text-body-small text-muted-foreground">${label}</span>`}</footer>`;
  const page = (body, cls = '') => `<section class="book-page bv2-page${cls}">${body}</section>`;
  const kicker = (t, id = '') => `<h3 class="text-body-small font-semibold bv2-kicker"${id ? ` id="${id}"` : ''}>${t}</h3>`;

  /* Values in the settings' own words, for the tiles, the at-a-glance rows and the summaries. */
  function settingsOf(s, d) {
    const attempts = ({'One attempt only': 1, '2 attempts': 2, '3 attempts': 3})[s.attempts] || 1;
    const minutes = parseInt(s.limit, 10) || 0;
    const calc = s.calculator === 'Allowed' ? (s.calculatorType || 'Basic') : 'None';
    return {attempts, minutes, calc, limit: minutes ? `${minutes} minutes` : 'No time limit', results: s.results || 'After submission',
      qShuffle: s.questionOrder === 'Shuffle', oShuffle: s.optionOrder === 'Shuffle', notes: s.notes === 'Allowed', resource: d.resource || 'None'};
  }
  function experience(v, esc, lead) {
    const b = t => `<strong class="font-semibold">${esc(t)}</strong>`;
    if (lead === 'overview') return `A ${v.minutes ? b(`${v.minutes}-minute`) + ' test' : 'test with ' + b('no time limit')}, ${b(plural(v.attempts, 'attempt'))}, items in ${v.qShuffle ? 'a shuffled' : 'a fixed'} order, ${v.calc === 'None' ? b('no calculator') : b(v.calc.toLowerCase() + ' calculator')}. ${v.results === 'Do not show' ? 'Scores are ' + b('not shown') : 'Scores are shown ' + b(v.results.toLowerCase())}.`;
    return `Learners take a ${v.minutes ? b(`${v.minutes}-minute`) + ' test' : 'test with no time limit'} with ${b(plural(v.attempts, 'attempt'))}. ${v.qShuffle || v.oShuffle ? `Items are ${v.qShuffle ? 'shuffled' : 'in a fixed order'} and answers are ${v.oShuffle ? 'shuffled' : 'in a fixed order'}` : 'Items and answers stay in a fixed order'}, ${v.calc === 'None' ? 'with no calculator' : `with a ${v.calc.toLowerCase()} calculator`}. ${v.results === 'Do not show' ? 'Scores are not shown.' : `Scores appear ${v.results.toLowerCase()}.`}`;
  }

  function overview({x, qs, d, a, s, esc, source}) {
    const v = settingsOf(s, d), pts = qs.reduce((n, q) => n + Number(q.marks || 1), 0);
    const levels = [...new Set(qs.map(dokOf))].sort((p, q) => p - q), dok = levels.length ? (levels.length > 1 ? `${levels[0]}–${levels.at(-1)}` : levels[0]) : '–';
    const stds = {}; qs.forEach(q => { const c = q.standard || (q.standards || [])[0] || x.standard; if (c) stds[c] = (stds[c] || 0) + 1; });
    if (!Object.keys(stds).length && x.standard) stds[x.standard] = qs.length;
    const intent = a?.i?.text?.trim(), matched = a?.matched || new Set();
    const cover = `<div class="bv2-cover"><span class="bv2-rings" aria-hidden="true"></span>
      <p class="text-body-small font-semibold bv2-kicker">${esc(source)} test</p><h2 class="text-heading font-semibold">${esc(x.title)}</h2>
      <div class="bv2-pills">${[x.grade ? `Grade ${x.grade}` : '', x.subject || 'Mathematics', x.standard].filter(Boolean).map(p => `<span class="bv2-pill text-body-base">${esc(p)}</span>`).join('')}</div>
      ${d.description ? `<p class="text-body-base bv2-desc">${esc(d.description)}</p>` : ''}
      <dl class="bv2-stats">${[[qs.length, qs.length === 1 ? 'item' : 'items'], [pts, pts === 1 ? 'point' : 'points'], [`DOK ${dok}`, 'depth']].map(([n, l]) => `<div><dt class="sr-only">${l}</dt><dd class="text-heading font-semibold">${n}</dd><dd class="text-body-base">${l}</dd></div>`).join('')}</dl>
      <p class="text-body-base bv2-publisher"><span class="bv2-mark" aria-hidden="true">C</span><span class="bv2-meta">${(source === 'Your' ? meta(['Draft', 'In My Tests']) : meta([`Published by ${esc(source)}`, 'Version 2', 'Updated Dec 2026']))}</span></p></div>`;
    const right = `<div class="bv2-stack">
      ${intent ? `<section aria-labelledby="bv2-intent">${kicker('Your intent', 'bv2-intent')}<div class="bv2-tint bv2-intent">${chip(I.target)}<div><p class="text-body-base font-semibold">${esc(intent)}</p><p class="text-body-base text-muted-foreground">From your search in Assessment Builder</p></div></div>
        <p class="bv2-matchline"><span class="text-heading font-semibold">${matched.size} of ${qs.length}</span><span class="text-body-base text-muted-foreground">${qs.length === 1 ? 'item matches' : 'items match'} your intent</span></p>
        <div class="bv2-segs" role="img" aria-label="${matched.size} of ${qs.length} items match">${qs.map((q, i) => `<span${matched.has(i + 1) ? ' class="is-on"' : ''}></span>`).join('')}</div></section>` : ''}
      <section aria-labelledby="bv2-stds">${kicker('Standards covered', 'bv2-stds')}<ul class="bv2-rows">${Object.entries(stds).map(([c, n]) => `<li class="bv2-row"><span class="badge badge-theme-light">${esc(c)}</span><span class="text-body-base bv2-grow">${esc(STD_NAMES[c] || x.title)}</span><span class="text-body-base text-muted-foreground">${plural(n, 'item')}</span></li>`).join('')}</ul></section>
      <section aria-labelledby="bv2-exp">${kicker('What learners experience', 'bv2-exp')}<p class="bv2-tint text-body-base">${experience(v, esc, 'overview')}</p></section></div>`;
    return `<div class="book-spread bv2-spread">${page(cover, ' bv2-page-cover')}${page(right)}</div>`;
  }

  function settings({qs, d, s, esc}) {
    const v = settingsOf(s, d);
    const tile = (icon, label, value) => `<div class="bv2-field">${chip(icon, ' bv2-chip-white')}<div><p class="text-body-small text-muted-foreground">${label}</p><p class="text-body-base font-semibold">${esc(value)}</p></div></div>`;
    const sw = (icon, label, sub, on) => `<li class="bv2-toggle">${chip(icon)}<div class="bv2-grow"><p class="text-body-base font-semibold" id="bv2-t-${label.replace(/\W/g, '')}">${label}</p><p class="text-body-small text-muted-foreground">${sub}</p></div><span class="switch" role="switch" aria-checked="${on}" aria-readonly="true" aria-labelledby="bv2-t-${label.replace(/\W/g, '')}"></span></li>`;
    const left = `<div class="bv2-stack">
      <section aria-labelledby="bv2-access"><div class="bv2-headrow">${kicker('Test access', 'bv2-access')}</div>
        <div class="bv2-fields">${tile(I.repeat, 'Attempts', plural(v.attempts, 'attempt'))}${tile(I.timer, 'Timer', v.limit)}${tile(I.eye, 'Show scores', v.results)}${tile(I.link, 'Resource link', v.resource)}</div></section>
      <section aria-labelledby="bv2-calc">${kicker('Calculator', 'bv2-calc')}<div class="tabs-list tabs-list-segmented bv2-calc" role="radiogroup" aria-labelledby="bv2-calc" aria-readonly="true">${['None', 'Basic', 'Scientific', 'Graphing'].map(c => `<span class="tab" role="radio" aria-checked="${v.calc === c}" aria-disabled="true">${c}</span>`).join('')}</div></section>
      <section aria-labelledby="bv2-behaviour">${kicker('Test behaviour', 'bv2-behaviour')}<ul class="bv2-toggles">${sw(I.shuffle, 'Randomise item order', 'Each learner gets a different order', v.qShuffle)}${sw(I.list, 'Shuffle answer options', 'Options appear in a different order', v.oShuffle)}${sw(I.pencil, 'Allow notes', 'Learners can jot notes during the test', v.notes)}</ul></section></div>`;
    const glance = [[I.shuffle, 'Item order', v.qShuffle ? 'Shuffled' : 'Fixed'], [I.list, 'Answer order', v.oShuffle ? 'Shuffled' : 'Fixed'], [I.calc, 'Calculator', v.calc], [I.pencil, 'Notes', v.notes ? 'On' : 'Off'], [I.link, 'Resource link', v.resource]];
    const right = `<div class="bv2-stack"><section aria-labelledby="bv2-glance">${kicker('At a glance', 'bv2-glance')}<ul class="bv2-rows bv2-glance">${glance.map(([ic, l, val]) => `<li class="bv2-row">${chip(ic)}<span class="text-body-base bv2-grow">${l}</span><span class="badge badge-secondary">${esc(val)}</span></li>`).join('')}</ul></section>
      <section class="bv2-summary" aria-labelledby="bv2-lx"><span class="bv2-rings" aria-hidden="true"></span><p class="text-body-small font-semibold bv2-kicker" id="bv2-lx">Learner experience</p><p class="text-body-base">${experience(v, esc, 'settings')}</p></section></div>`;
    return `<div class="book-spread bv2-spread">${page(left)}${page(right)}</div>`;
  }

  /* A line plot drawn from the item text, e.g. "two ribbons at 1/4 meter, three at 1/2 meter". */
  const WORDS = {one: 1, two: 2, three: 3, four: 4, five: 5, six: 6};
  function linePlot(stem) {
    const re = /\b(one|two|three|four|five|six|\d+)(?:\s+[a-z]+)?\s+at\s+(?:(\d+)\s+)?(\d+)\/(\d+)/gi, pts = [];
    let m; while ((m = re.exec(stem))) pts.push({n: WORDS[m[1].toLowerCase()] || Number(m[1]), v: Number(m[2] || 0) + Number(m[3]) / Number(m[4]), den: Number(m[4])});
    if (pts.length < 2 || pts.some(p => !p.n || p.n > 6)) return '';
    const den = Math.max(...pts.map(p => p.den)), lo = Math.floor(Math.min(...pts.map(p => p.v))), W = 560, x0 = 40, x1 = W - 40, X = v => x0 + (v - lo) * (x1 - x0);
    const frac = k => { const whole = lo + Math.floor(k / den), r = k % den; if (!r) return String(whole); const g = (a, b) => b ? g(b, a % b) : a, d0 = g(r, den); return `${whole ? whole + ' ' : ''}${r / d0}/${den / d0}`; };
    const ticks = Array.from({length: den + 1}, (_, k) => `<line x1="${X(lo + k / den)}" x2="${X(lo + k / den)}" y1="102" y2="114"/><text x="${X(lo + k / den)}" y="136" text-anchor="middle">${frac(k)}</text>`).join('');
    const marks = pts.flatMap(p => Array.from({length: p.n}, (_, j) => `<text class="bv2-x" x="${X(p.v)}" y="${92 - j * 18}" text-anchor="middle">×</text>`)).join('');
    return `<figure class="bv2-plot"><svg viewBox="0 0 ${W} 150" role="img" aria-label="Line plot: ${pts.map(p => `${p.n} at ${frac(Math.round((p.v - lo) * den))}`).join(', ')}"><line x1="${x0}" x2="${x1}" y1="108" y2="108"/>${ticks}${marks}</svg></figure>`;
  }

  function items({x, qs, a, esc, index}) {
    const matched = a?.matched, pts = qs.reduce((n, q) => n + Number(q.marks || 1), 0), q = qs[index];
    const list = `<div class="bv2-stack"><div class="bv2-headrow">${kicker(plural(qs.length, 'item'), 'bv2-items')}${matched ? `<span class="text-body-base text-muted-foreground">${matched.size} of ${qs.length} match your intent</span>` : ''}</div>
      <ol class="bv2-qlist" aria-labelledby="bv2-items">${qs.map((it, i) => `<li><button type="button" class="bv2-q${i === index ? ' is-on' : ''}" data-book-pick="${i}" aria-pressed="${i === index}"><span class="bv2-num text-body-small font-semibold" aria-hidden="true">${i + 1}</span><span class="bv2-grow"><span class="text-body-base font-semibold bv2-qstem">${esc(it.stem)}</span><span class="text-body-small bv2-qmeta bv2-meta">${meta([kind(it), plural(Number(it.marks || 1), 'point'), `DOK ${dokOf(it)}`])}</span></span></button></li>`).join('')}</ol></div>`;
    const left = list + foot('', '', `<span class="text-body-small text-muted-foreground bv2-meta">${meta([plural(qs.length, 'item'), plural(pts, 'point')])}</span><button type="button" class="btn btn-link bv2-link" data-bv2-browse aria-haspopup="dialog">Browse similar items${svg(I.arrow)}</button>`);
    const opts = q?.options || [];
    const right = q ? `<div class="bv2-stack"><div class="bv2-headrow">${kicker(`Item ${index + 1}`, 'bv2-q-title')}<button type="button" class="btn btn-ghost btn-sm" data-book-full-preview>${svg(I.eye)}Learner preview</button></div>
      <p class="text-body-base font-semibold bv2-stem">${esc(q.stem)}</p>${linePlot(q.stem)}
      ${opts.length ? `<ol class="bv2-options" aria-label="Answer options">${opts.map((o, i) => `<li class="bv2-option${i === q.correct ? ' is-correct' : ''}"><span class="bv2-letter text-body-base font-semibold" aria-hidden="true">${'ABCDEFGH'[i]}</span><span class="text-body-base bv2-grow">${esc(o)}</span>${i === q.correct ? `<span class="badge badge-success">${svg(I.check)}Correct</span>` : ''}</li>`).join('')}</ol>` : '<p class="bv2-tint text-body-base text-muted-foreground">Learners type their answer. You score it.</p>'}
      <div class="bv2-tags">${[q.standard || x.standard, `DOK ${dokOf(q)}`, auto(q) ? 'Auto-scored' : 'You score it'].filter(Boolean).map(t => `<span class="badge badge-outline">${esc(t)}</span>`).join('')}</div></div>`
      : '<p class="text-body-base text-muted-foreground">This test has no items yet.</p>';
    return `<div class="book-spread bv2-spread">${page(left)}${page(right)}</div>`;
  }

  /* Browse similar items: a dialog over the booklet that lists Item Bank items, same standard first, then the
     same grade. Adding one puts it at the end of this preview's test and redraws the Items spread. */
  let last = null;
  const TYPES = {'Multiple choice': 'Choice', 'Multi-select': 'Multi-select', 'True/False': 'Choice', 'Text': 'Text entry'};
  const bankItems = () => (typeof window.capItemBankData === 'function' ? window.capItemBankData() : []);
  const toItem = b => ({id: 'bank-' + b.id, bankId: b.id, type: TYPES[b.type] || 'Choice', displayType: b.type, stem: b.stem, options: b.type === 'Text' ? [] : (b.opts || []), correct: (b.correct || [0])[0], marks: 1, standard: b.std, dok: (/depth of knowledge (\d)/.exec(b.req || '') || [])[1]});
  function browse() {
    if (!last) return;
    const {x, esc} = last, qs = x.questions || (x.questions = []);
    const grade = String(x.grade || '').replace(/\D/g, ''), std = x.standard || '';
    const taken = () => new Set(qs.map(q => q.bankId).filter(Boolean));
    const pool = bankItems().filter(b => b.std === std || b.grade === grade).sort((a, b) => (b.std === std) - (a.std === std));
    document.getElementById('bv2-browse')?.remove();
    const d = document.createElement('dialog');
    d.className = 'dialog bv2-browse'; d.id = 'bv2-browse'; d.setAttribute('aria-labelledby', 'bv2-browse-title');
    d.innerHTML = `<div class="dialog-header"><h2 class="dialog-title" id="bv2-browse-title">Browse similar items</h2><p class="dialog-description">Items for Grade ${esc(grade)} ${esc(x.subject || 'Mathematics')}. Items on ${esc(std || 'this standard')} come first.</p><button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close" data-bv2-close>${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button></div>
      <div class="dialog-body bv2-browse-body"><div class="search"><span class="search-icon" aria-hidden="true">${svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')}</span><input class="input search-input" type="search" placeholder="Search items" aria-label="Search items" data-bv2-q></div><ul class="bv2-browse-list" aria-live="polite"></ul></div>
      <div class="dialog-footer"><span class="text-body-base text-muted-foreground" data-bv2-count></span><button type="button" class="btn" data-bv2-close>Done</button></div>`;
    document.body.append(d);
    const list = d.querySelector('.bv2-browse-list'), count = d.querySelector('[data-bv2-count]');
    let added = 0;
    const draw = () => {
      const t = d.querySelector('[data-bv2-q]').value.trim().toLowerCase(), have = taken();
      const rows = pool.filter(b => !t || (b.stem + ' ' + b.std + ' ' + b.type).toLowerCase().includes(t));
      list.innerHTML = rows.length ? rows.map(b => `<li class="bv2-browse-item"><span class="bv2-grow"><span class="text-body-small text-muted-foreground bv2-meta">${meta([esc(b.std), esc(b.type), 'Grade ' + esc(b.grade)])}</span><span class="text-body-base">${esc(b.stem)}</span></span>${have.has(b.id) ? `<button type="button" class="btn btn-outline btn-sm" disabled>${svg(I.check)}Added</button>` : `<button type="button" class="btn btn-outline btn-sm" data-bv2-add="${esc(b.id)}">Add</button>`}</li>`).join('') : '<li class="text-body-base text-muted-foreground">No items match your search.</li>';
      count.textContent = added ? plural(added, 'item') + ' added' : plural(rows.length, 'item');
    };
    d.addEventListener('input', draw);
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-bv2-close]')) { d.close(); return; }
      const add = e.target.closest('[data-bv2-add]');
      if (add) { const b = pool.find(i => i.id === add.dataset.bv2Add); if (b) { qs.push(toItem(b)); added++; redraw(); draw(); list.querySelector('button:not([disabled])')?.focus(); } }
    });
    d.addEventListener('close', () => { d.remove(); document.querySelector('[data-bv2-browse]')?.focus(); });
    draw(); d.showModal();
  }
  function redraw() {
    const p = document.querySelector('.bv2-booklet .book-shell[data-view="items"] .ad-card-panel');
    if (p && last) p.innerHTML = items(Object.assign({}, last, {qs: last.x.questions || []}));
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-bv2-browse]')) browse(); });

  window.capBookletV2 = {panel: (view, ctx) => { last = ctx; return view === 'items' ? items(ctx) : view === 'settings' ? settings(ctx) : overview(ctx); }};
})();
