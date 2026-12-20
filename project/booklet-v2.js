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
    bolt: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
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
  // 20 Dec (designer): no page labels or numbers at the foot of booklet pages.
  const foot = () => '';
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

  /* 18 Dec (designer, v2 mock-ups): estimated minutes, points and auto-scoring shared by the three views. */
  const pointsOf = qs => qs.reduce((n, q) => n + Number(q.marks || 1), 0);
  const minutesOf = (qs, v) => v.minutes || Math.max(1, qs.reduce((n, q) => n + (auto(q) ? 2 : 5), 0));
  const intentLine = a => a?.ev ? `<section class="bv2-match" aria-labelledby="bv2-match">${kicker('Aligned to your intent', 'bv2-match')}
      <p class="bv2-matchline"><span class="text-heading font-semibold bv2-nowrap">${a.pct}%</span><span class="text-body-base text-muted-foreground">${a.matched.size} of ${plural(a.qn, 'item')} match</span></p>${a.i?.text ? `<p class="text-body-base">${esc0(a.i.text)}</p>` : ''}
      <div class="bv2-segs" role="img" aria-label="${a.matched.size} of ${a.qn} items match your intent">${Array.from({length: a.qn}, (_, k) => `<span${a.matched.has(k + 1) ? ' class="is-on"' : ''}></span>`).join('')}</div></section>` : '';
  let esc0 = t => String(t);

  function overview({x, qs, d, a, s, esc, source}) {
    esc0 = esc;
    const v = settingsOf(s, d), pts = pointsOf(qs), mins = minutesOf(qs, v), autoN = qs.filter(auto).length;
    const levels = [...new Set(qs.map(dokOf))].sort((p, q) => p - q), dok = levels.length ? (levels.length > 1 ? `${levels[0]}–${levels.at(-1)}` : levels[0]) : '–';
    const stds = {}; qs.forEach(q => { const c = q.standard || (q.standards || [])[0] || x.standard; if (c) stds[c] = (stds[c] || 0) + 1; });
    if (!Object.keys(stds).length && x.standard) stds[x.standard] = qs.length;
    const cover = `<div class="bv2-cover"><span class="bv2-rings" aria-hidden="true"></span>
      <p class="text-body-small font-semibold bv2-kicker">${esc(source)} test</p><h2 class="text-heading font-semibold">${esc(x.title)}</h2>
      <div class="bv2-pills">${[x.grade ? `Grade ${x.grade}` : '', x.subject || 'Mathematics', x.standard].filter(Boolean).map(p => `<span class="bv2-pill text-body-base">${esc(p)}</span>`).join('')}</div>
      ${d.description ? `<p class="text-body-base bv2-desc">${esc(d.description)}</p>` : ''}
      ${intentLine(a && {...a, qn: qs.length})}
      <dl class="bv2-stats">${[[qs.length, qs.length === 1 ? 'item' : 'items'], [pts, pts === 1 ? 'point' : 'points'], [`~${mins}`, mins === 1 ? 'minute' : 'minutes'], [`DOK ${dok}`, 'depth']].map(([n, l]) => `<div><dt class="sr-only">${l}</dt><dd class="text-heading font-semibold">${n}</dd><dd class="text-body-base">${l}</dd></div>`).join('')}</dl>
      <p class="text-body-base bv2-publisher"><span class="bv2-mark" aria-hidden="true">C</span><span class="bv2-meta">${(source === 'Your' ? meta(['Draft', 'In My Tests']) : meta([`Published by ${esc(source)}`, 'Version 2', 'Updated Dec 2026']))}</span></p></div>`;
    const types = {}; qs.forEach(q => { types[kind(q)] = (types[kind(q)] || 0) + 1; });
    /* 20 Dec (designer): the intent match sits on the cover, so the right page has more room. */
    const right = `<div class="bv2-stack">
      <section aria-labelledby="bv2-stds">${kicker('Standards covered', 'bv2-stds')}<ul class="bv2-rows bv2-plain">${Object.entries(stds).map(([c, n]) => `<li class="bv2-row"><span class="badge badge-theme-light">${esc(c)}</span><span class="text-body-base bv2-grow">${esc(STD_NAMES[c] || x.title)}</span><span class="text-body-base text-muted-foreground">${n} of ${plural(qs.length, 'item')}</span></li>`).join('')}</ul></section>
      <section aria-labelledby="bv2-inside">${kicker('What’s inside', 'bv2-inside')}<ol class="bv2-rows">${qs.slice(0, 3).map((q, k) => `<li class="bv2-row"><span class="bv2-num text-body-small font-semibold" aria-hidden="true">${k + 1}</span><span class="bv2-grow bv2-two"><span class="text-body-base bv2-clip">${esc(q.stem)}</span><span class="text-body-small text-muted-foreground bv2-meta">${meta([kind(q), `DOK ${dokOf(q)}`, plural(Number(q.marks || 1), 'point')])}</span></span>${auto(q) ? `<span class="badge badge-theme-light bv2-auto">${svg(I.bolt)}Auto</span>` : '<span class="badge badge-secondary">You score</span>'}</li>`).join('')}</ol>${qs.length > 3 ? `<p class="text-body-small text-muted-foreground">+${qs.length - 3} more ${qs.length - 3 === 1 ? 'item' : 'items'}</p>` : ''}</section>
      <section aria-labelledby="bv2-scoring">${kicker('Scoring', 'bv2-scoring')}<dl class="bv2-strip">${[[`${autoN} of ${qs.length}`, 'items auto-scored'], [qs.length - autoN, 'need your scoring'], [autoN === qs.length ? 'On submit' : 'After scoring', 'results ready']].map(([n, l]) => `<div><dt class="sr-only">${l}</dt><dd class="text-body-base font-semibold">${n}</dd><dd class="text-body-small text-muted-foreground">${l}</dd></div>`).join('')}</dl></section>
      ${qs.length ? `<section aria-labelledby="bv2-types">${kicker('Item types', 'bv2-types')}<div class="bv2-typebar" role="img" aria-label="${Object.entries(types).map(([t, n]) => `${t} ${n}`).join(', ')}">${Object.entries(types).map(([t, n], k) => `<span class="bv2-type-${k % 3}" style="flex:${n}"></span>`).join('')}</div>
        <ul class="bv2-legend text-body-small">${Object.entries(types).map(([t, n], k) => `<li><span class="bv2-dot bv2-type-${k % 3}" aria-hidden="true"></span>${esc(t)} ${n}</li>`).join('')}</ul></section>` : ''}</div>${foot('Overview', 1)}`;
    return `<div class="book-spread bv2-spread">${page(cover, ' bv2-page-cover')}${page(right)}</div>`;
  }

  function settings({x, qs, d, s, esc}) {
    const v = settingsOf(s, d), mins = minutesOf(qs, v);
    const tile = (icon, label, value) => `<div class="bv2-field">${chip(icon, ' bv2-chip-white')}<div><p class="text-body-small text-muted-foreground">${label}</p><p class="text-body-base font-semibold">${esc(value)}</p></div></div>`;
    const sw = (key, on, off, icon, label, sub, value) => `<li class="bv2-toggle">${chip(icon)}<div class="bv2-grow"><p class="text-body-base font-semibold" id="bv2-t-${key}">${label}</p><p class="text-body-small text-muted-foreground">${sub}</p></div><button type="button" class="switch" role="switch" aria-checked="${value}" aria-labelledby="bv2-t-${key}" data-bv2-set="${key}" data-on="${on}" data-off="${off}"></button></li>`;
    const left = `<div class="bv2-stack">
      <section aria-labelledby="bv2-access">${kicker('Test access', 'bv2-access')}
        <div class="bv2-fields">${tile(I.repeat, 'Attempts', plural(v.attempts, 'attempt'))}${tile(I.timer, 'Timer', v.limit)}${tile(I.eye, 'Show scores', v.results)}${tile(I.link, 'Resource link', v.resource)}</div></section>
      <section aria-labelledby="bv2-calc">${kicker('Calculator', 'bv2-calc')}<div class="tabs-list tabs-list-segmented bv2-calc" role="group" aria-labelledby="bv2-calc">${['None', 'Basic', 'Scientific', 'Graphing'].map(c => `<button type="button" class="tab" aria-pressed="${v.calc === c}" data-bv2-calc="${c}">${c}</button>`).join('')}</div></section>
      <section aria-labelledby="bv2-behaviour">${kicker('Test behaviour', 'bv2-behaviour')}<ul class="bv2-toggles">${sw('questionOrder', 'Shuffle', 'As created', I.shuffle, 'Randomise item order', 'Each learner gets a different order', v.qShuffle)}${sw('optionOrder', 'Shuffle', 'As created', I.list, 'Shuffle answer options', 'Options appear in a different order', v.oShuffle)}${sw('notes', 'Allowed', 'Not allowed', I.pencil, 'Allow notes', 'Learners can jot notes during the test', v.notes)}</ul></section></div>${foot('Settings', 2)}`;
    const shown = v.results === 'Do not show' ? 'Your teacher shares your scores later.' : `Your scores appear ${v.results === 'After submission' ? 'after you submit' : v.results.toLowerCase()}.`;
    const right = `<div class="bv2-stack"><section aria-labelledby="bv2-sees">${kicker('What learners see', 'bv2-sees')}
      <div class="bv2-window" aria-label="Learner view of the test start"><div class="bv2-window-bar"><span class="bv2-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
        <div class="bv2-window-body"><p class="text-body-small font-semibold bv2-kicker bv2-meta">${meta([esc(x.subject || 'Mathematics'), x.grade ? `Grade ${esc(x.grade)}` : ''])}</p><p class="text-heading font-semibold">${esc(x.title)}</p>
          <div class="bv2-pills">${[[I.timer, v.minutes ? plural(v.minutes, 'minute') : `About ${plural(mins, 'minute')}`], [I.repeat, plural(v.attempts, 'attempt')], ['', plural(qs.length, 'item')]].map(([ic, t]) => `<span class="bv2-pill bv2-pill-card text-body-base">${ic ? svg(ic) : ''}${t}</span>`).join('')}</div>
          <div class="bv2-tools"><p class="text-body-small text-muted-foreground">Tools for this test</p><div class="bv2-tags"><span class="badge badge-secondary">${v.calc === 'None' ? 'Calculator off' : `${v.calc} calculator`}</span><span class="badge badge-secondary">${v.notes ? 'Notes on' : 'Notes off'}</span></div></div>
          <p class="text-body-base text-muted-foreground">${shown}</p><span class="btn btn-lg bv2-start" aria-hidden="true">Start test</span></div></div>
      <p class="text-body-base bv2-live">${svg(I.check)}Updates as you change settings</p></section>
      <section class="bv2-note" aria-labelledby="bv2-defaults">${kicker('Defaults, not final', 'bv2-defaults')}<p class="text-body-base">These are the test’s defaults. You can change timing, tools and supports for each class when you assign.</p></section></div>${foot('Settings', 3)}`;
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

  /* Why a wrong option is wrong: the item's own misconception notes, else a check of the usual fraction slips. */
  function misconception(q, k) {
    const own = (q.misconceptions || q.distractors || [])[k];
    if (own) return typeof own === 'string' ? own : own.text || own.label || '';
    const m = /(\d+)\/(\d+)\s*([+−-])\s*(\d+)\/(\d+)/.exec(q.stem || ''), o = /^\s*(\d+)\/(\d+)\s*$/.exec(String((q.options || [])[k] || ''));
    if (!m || !o) return '';
    const [a, b, op, c, dd] = [Number(m[1]), Number(m[2]), m[3], Number(m[4]), Number(m[5])], [n, den] = [Number(o[1]), Number(o[2])], add = op === '+';
    const lcm = (p, r) => { const g = (x, y) => y ? g(y, x % y) : x; return p * r / g(p, r); }, L = lcm(b, dd);
    if (n === (add ? a + c : Math.abs(a - c)) && den === (add ? b + dd : Math.abs(b - dd))) return `${add ? 'Added' : 'Subtracted'} numerators and denominators`;
    if (den === L && n === (add ? a + c : Math.abs(a - c))) return `${add ? 'Added' : 'Subtracted'} numerators only, kept a common denominator`;
    if (den === L && n === Math.abs(a * L / b - c * L / dd) && add) return 'Subtracted instead of adding';
    if (den === L && n === a * L / b + c * L / dd && !add) return 'Added instead of subtracting';
    return '';
  }
  let keyView = true;
  function items({x, qs, a, esc, index}) {
    const pts = pointsOf(qs), autoN = qs.filter(auto).length, q = qs[index];
    const sugg = suggestions(a, x, qs);
    const left = `<div class="bv2-stack bv2-stack-fill"><section aria-labelledby="bv2-items">${kicker('Items in this test', 'bv2-items')}
      <p class="text-body-base text-muted-foreground bv2-counts">${[[qs.length, qs.length === 1 ? 'item' : 'items'], [pts, pts === 1 ? 'point' : 'points'], [autoN, 'auto-scored']].map(([n, l]) => `<span><strong class="font-semibold">${n}</strong> ${l}</span>`).join('')}</p>
      <ol class="bv2-qlist">${qs.map((it, i) => `<li><button type="button" class="bv2-q${i === index ? ' is-on' : ''}" data-book-pick="${i}" aria-pressed="${i === index}"><span class="bv2-num text-body-small font-semibold" aria-hidden="true">${i + 1}</span><span class="bv2-grow"><span class="text-body-base bv2-qstem">${esc(it.stem)}</span><span class="text-body-small bv2-qmeta bv2-meta">${meta([kind(it), esc(it.standard || x.standard || ''), `DOK ${dokOf(it)}`, plural(Number(it.marks || 1), 'point')])}</span></span>${a?.ev && !a.matched.has(i + 1) ? '<span class="badge badge-warning">Off intent</span>' : ''}</button></li>`).join('')}</ol>
      </section>
      ${sugg.length ? `<section class="bv2-suggest bv2-suggest-sm" aria-labelledby="bv2-suggest">${kicker('Suggested items', 'bv2-suggest')}<p class="text-body-small text-muted-foreground">${a.pct}% of this test matches your intent. Add these to close the gap.</p>
        <ul class="bv2-rows bv2-plain">${sugg.map(b => `<li class="bv2-row"><span class="bv2-grow bv2-two"><span class="text-body-small font-semibold bv2-clip">${esc(b.stem)}</span><span class="text-body-small text-muted-foreground bv2-meta">${meta([esc(b.std || b.standard || ''), esc(b.type || kind(b)), b.area ? esc(b.area) : ''])}</span></span><button type="button" class="btn btn-secondary btn-sm" data-bv2-suggest="${esc(b.id)}">${svg(I.plus)}Add</button></li>`).join('')}</ul></section>` : ''}
      <button type="button" class="btn btn-link bv2-link bv2-browse-link" data-bv2-browse aria-haspopup="dialog">Browse similar items${svg(I.arrow)}</button></div>${foot('Items', 4)}`;
    const opts = q?.options || [], letter = k => 'ABCDEFGH'[k], why = q && (q.rationale || q.explanation || q.why);
    const right = q ? `<div class="bv2-stack"><div class="bv2-headrow">${kicker(`Item ${index + 1} of ${qs.length}`, 'bv2-q-title')}<button type="button" class="btn btn-ghost btn-sm" data-book-full-preview>${svg(I.eye)}Learner preview</button></div>
      <div class="bv2-qcard"><p class="bv2-tags"><span class="badge badge-theme-light">${esc(q.standard || x.standard || '')}</span><span class="text-body-base text-muted-foreground bv2-meta">${meta([kind(q), plural(Number(q.marks || 1), 'point')])}</span></p>
        <p class="text-body-base font-semibold bv2-stem">${esc(q.stem)}</p>${linePlot(q.stem)}
        ${opts.length ? `<ol class="bv2-options" aria-label="Answer options">${opts.map((o, k) => { const ok = keyView && k === q.correct, why2 = keyView && k !== q.correct ? misconception(q, k) : ''; return `<li class="bv2-option${ok ? ' is-correct' : ''}"><span class="bv2-letter text-body-small font-semibold" aria-hidden="true">${letter(k)}</span><span class="text-body-base bv2-grow">${esc(o)}</span>${ok ? `<span class="badge badge-success">${svg(I.check)}Correct</span>` : why2 ? `<span class="badge badge-outline bv2-why">${esc(why2)}</span>` : ''}</li>`; }).join('')}</ol>` : `<p class="bv2-tint text-body-base text-muted-foreground">${keyView && q.sampleAnswer ? esc(q.sampleAnswer) : 'Learners type their answer. You score it.'}</p>`}</div>
      ${keyView && why ? `<section class="bv2-note" aria-labelledby="bv2-why">${kicker(opts.length && q.correct != null ? `Why ${letter(q.correct)} is correct` : 'How to score it', 'bv2-why')}<p class="text-body-base">${esc(why)}</p></section>` : ''}
      <div class="bv2-headrow"><div class="bv2-tags"><span class="badge badge-theme-light">${svg(I.bolt)}${auto(q) ? 'Auto-scored' : 'You score it'}${auto(q) ? '<span class="bv2-sep">all or nothing</span>' : ''}</span><span class="badge badge-theme-light">Read aloud ready</span></div></div></div>${foot('Items', 5)}`
      : `<p class="text-body-base text-muted-foreground">This test has no items yet.</p>${foot('Items', 5)}`;
    return `<div class="book-spread bv2-spread">${page(left)}${page(right)}</div>`;
  }

  /* Items to close the intent gap: the journey's own suggestion first, then Item Bank items on the test's standard. */
  function suggestions(a, x, qs) {
    if (!a?.ev || a.matched.size >= qs.length && !a.gap) return [];
    const have = new Set(qs.flatMap(q => [q.id, q.bankId, q.stem]));
    const out = [];
    if (a.suggestion && !have.has(a.suggestion.id) && !have.has(a.suggestion.stem)) out.push({...a.suggestion, std: a.suggestion.standard, type: kind(a.suggestion), area: a.gap?.area, own: true});
    const grade = String(x.grade || '').replace(/\D/g, '');
    bankItems().filter(b => (b.std === x.standard || (a.gap && String(b.grade) === grade && (window.capItemIntent?.focusOf?.(b) || []).includes(a.gap.area))) && !have.has(b.id) && !have.has('bank-' + b.id) && !have.has(b.stem))
      .forEach(b => { if (out.length < 3 && !out.some(o => o.stem === b.stem)) out.push(b); });
    return out;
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
  function redraw(view = 'items') {
    const p = document.querySelector(`.bv2-booklet .book-shell[data-view="${view}"] .ad-card-panel`);
    if (p && last) p.innerHTML = render(view, Object.assign({}, last, {qs: last.x.questions || []}));
  }
  /* Settings changed in the preview stay for this visit (per test) and redraw what learners see. */
  const edits = {};
  const render = (view, ctx) => { last = ctx; ctx.s = {...ctx.s, ...(edits[ctx.x.id] || {})}; return view === 'items' ? items(ctx) : view === 'settings' ? settings(ctx) : overview(ctx); };
  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-bv2-browse]')) { browse(); return; }
    const key = t.closest('[data-bv2-key]'); if (key) { keyView = key.dataset.bv2Key === 'key'; redraw('items'); document.querySelector(`[data-bv2-key="${key.dataset.bv2Key}"]`)?.focus(); return; }
    const setting = t.closest('[data-bv2-set], [data-bv2-calc]');
    if (setting && last) {
      const e2 = edits[last.x.id] || (edits[last.x.id] = {});
      if (setting.dataset.bv2Calc) { const c = setting.dataset.bv2Calc; e2.calculator = c === 'None' ? 'Not allowed' : 'Allowed'; if (c !== 'None') e2.calculatorType = c; }
      else { const k = setting.dataset.bv2Set; e2[k] = setting.getAttribute('aria-checked') === 'true' ? setting.dataset.off : setting.dataset.on; }
      const sel = setting.dataset.bv2Calc ? `[data-bv2-calc="${setting.dataset.bv2Calc}"]` : `[data-bv2-set="${setting.dataset.bv2Set}"]`;
      redraw('settings'); document.querySelector(sel)?.focus(); return;
    }
    const add = t.closest('[data-bv2-suggest]');
    if (add && last) {
      const qs = last.x.questions || (last.x.questions = []), id = add.dataset.bv2Suggest;
      const own = last.a?.suggestion?.id === id ? last.a.suggestion : null, b = own ? null : bankItems().find(i => i.id === id);
      if (own) qs.push({...own}); else if (b) qs.push(toItem(b));
      redraw('items'); document.querySelector('[data-bv2-suggest]')?.focus() || document.querySelector('[data-bv2-browse]')?.focus();
    }
  });

  window.capBookletV2 = {panel: (view, ctx) => render(view, ctx)};
})();
