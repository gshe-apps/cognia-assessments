/* 23 Dec 2026: the test booklet on Overview. "Edit test" opens it on its closed cover, with the suggested tests on the left;
   Next opens the items and then the settings. "View test" shows the same booklet for an assigned test, without changing it.
   The pages use the booklet classes of booklet-v2.js (.bv2-*); the dialog itself is .obk in educator.css.

   capTestBooklet({trigger, cls, subject, current: title, tests: [forms], readOnly, pool: [items], formFor(title),
     onPick(title), onEdit(form)}) */
(() => {
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const I = {
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', prev: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  bolt: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  repeat: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.46-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.97a4 4 0 0 1 3.3 1.7l5.46 8.6a4 4 0 0 0 3.3 1.7H22"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8M16 14v4M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01"/>',
  sound: '<path d="M11 5 6 9H2v6h4l5 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  marker: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
  bars: '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M12 4v6M9 14v6M15 14v6"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>'
 };
 const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
 const kind = q => q.displayType || ({'Text entry': 'Short answer', 'Extended text': 'Extended response', 'Choice': 'Multiple choice'}[q.type] || q.type || 'Multiple choice');
 const auto = q => /choice|select|fraction/i.test(kind(q)), pts = q => Number(q.marks || 1);
 const dok = q => Number(q.dok || (!auto(q) ? 3 : (q.stem || '').length > 70 ? 2 : 1));
 const meta = parts => parts.filter(Boolean).map(p => `<span>${esc(p)}</span>`).join('');
 const kicker = (t, id) => `<h3 class="text-body-small font-semibold bv2-kicker" id="${id}">${t}</h3>`;
 const rings = '<span class="bv2-rings" aria-hidden="true"></span>';
 const TOOLS = [['Read aloud', 'sound', 'Reads the items to learners', true], ['Highlighter', 'marker', 'Mark words while reading'], ['Ruler', 'ruler', 'Measure on the screen'], ['Fraction bars', 'bars', 'Compare fractions side by side'], ['Notes', 'pencil', 'Jot notes during the test']];

 window.capTestBooklet = ({trigger, cls, subject, current, tests, readOnly = false, pool = [], formFor, onPick, onEdit}) => {
  let feedback = '';
  let page = 1, at = 0, adding = false, query = '', form = tests.find(f => f.title === current) || tests[0];
  const list = tests.map(f => f.title), stats = f => window.capOverviewCards.formStats(f), qs = () => form.questions || [];
  const d = document.createElement('dialog');
  d.className = 'dialog obk'; d.setAttribute('aria-label', readOnly ? `View ${form.title}` : `Edit the test for ${cls}`);

  const row = title => { const f = title === form.title ? form : formFor(title), s = stats(f), here = title === form.title;
   return `<li><button type="button" class="obk-test" data-obk-test="${esc(title)}" aria-pressed="${here}"><span class="obk-mini" aria-hidden="true">${rings}</span><span class="bv2-two"><span class="text-body-small font-semibold bv2-clip">${esc(title)}</span><span class="text-body-small text-muted-foreground">${plural(s.n, 'item')}, ${s.min} min</span></span></button></li>`; };
  const cover = () => {
   const s = stats(form), levels = [...new Set(qs().map(dok))].sort((a, b) => a - b), depth = levels.length > 1 ? `${levels[0]}–${levels.at(-1)}` : levels[0] || '–';
   return `<div class="bv2-cover obk-cover">${rings}<p class="text-body-small font-semibold bv2-kicker">${form.built ? 'Your' : 'Cognia'} test</p><h2 class="text-heading font-semibold">${esc(form.title)}</h2>
    <div class="bv2-pills">${['Grade ' + form.grade, form.subject, form.standard].filter(Boolean).map(p => `<span class="bv2-pill text-body-base">${esc(p)}</span>`).join('')}</div>
    <dl class="bv2-stats">${[[s.n, s.n === 1 ? 'item' : 'items'], [s.pts, s.pts === 1 ? 'point' : 'points'], ['~' + s.min, 'minutes'], [depth, 'DOK']].map(([n, l]) => `<div><dt class="sr-only">${l}</dt><dd class="text-heading font-semibold">${n}</dd><dd class="text-body-base">${l}</dd></div>`).join('')}</dl>
    <p class="text-body-small bv2-publisher"><span class="bv2-mark" aria-hidden="true">${form.built ? 'Y' : 'C'}</span><span class="bv2-meta">${form.built ? meta(['Built by you']) : meta(['Published by Cognia', 'Version 2', 'Updated Dec 2026'])}</span></p></div>`;
  };
  const line = q => `<span class="text-body-small text-muted-foreground bv2-meta">${meta([kind(q), q.standard || form.standard, 'DOK ' + dok(q), plural(pts(q), 'point')])}</span>`;
  const itemsPage = () => {
   const all = qs();
   return `<section class="obk-page" aria-label="Items"><div class="obk-head"><h2 class="text-body-base font-semibold bv2-clip">${esc(form.title)}</h2><p class="bv2-counts text-body-small text-muted-foreground">${[[all.length, all.length === 1 ? 'item' : 'items'], [all.reduce((n, q) => n + pts(q), 0), 'points'], [all.filter(auto).length, 'auto-scored']].map(([n, l]) => `<span><strong class="text-body-base font-semibold">${n}</strong> ${l}</span>`).join('')}</p></div>
    <ol class="obk-items" data-obk-items>${all.map((q, i) => `<li class="obk-item${i === at && !adding ? ' is-on' : ''}"><button type="button" class="obk-itempick" data-obk-item="${i}" aria-pressed="${i === at && !adding}"><span class="bv2-num text-body-small font-semibold" aria-hidden="true">${i + 1}</span><span class="bv2-grow bv2-two"><span class="text-body-base bv2-clip">${esc(q.stem)}</span>${line(q)}</span></button>${readOnly || all.length < 2 ? '' : `<button type="button" class="btn btn-ghost btn-icon btn-sm" data-obk-drop="${i}" aria-label="Remove item ${i + 1}">${svg(I.trash)}</button>`}</li>`).join('')}</ol>
    <div class="obk-foot">${readOnly ? '' : `<button type="button" class="btn btn-ghost" data-obk-add aria-expanded="${adding}">${svg(I.plus)}Add items</button>`}</div></section>${adding ? addPage() : itemPage()}`;
  };
  const itemPage = () => {
   const q = qs()[at], opts = q?.options || []; if (!q) return '<section class="obk-page"></section>';
   return `<section class="obk-page" aria-label="Item preview"><div class="obk-head">${kicker(`Item ${at + 1} of ${qs().length}`, 'obk-item-title')}<button type="button" class="btn btn-ghost btn-sm" data-obk-learner>${svg(I.eye)}Learner preview</button></div>
    <div class="obk-scroll"><div class="bv2-qcard"><p class="bv2-tags"><span class="badge badge-theme-light">${esc(q.standard || form.standard)}</span><span class="text-body-base text-muted-foreground bv2-meta">${meta([kind(q), plural(pts(q), 'point')])}</span></p><p class="text-body-base font-semibold">${esc(q.stem)}</p>
     ${opts.length ? `<ol class="bv2-options" aria-label="Answer options">${opts.map((o, k) => `<li class="bv2-option${k === q.correct ? ' is-correct' : ''}"><span class="bv2-letter text-body-small font-semibold" aria-hidden="true">${'ABCDEFGH'[k]}</span><span class="text-body-base bv2-grow">${esc(o)}</span>${k === q.correct ? `<span class="badge badge-success">${svg(I.check)}Correct</span>` : ''}</li>`).join('')}</ol>` : `<p class="bv2-tint text-body-base text-muted-foreground">${esc(q.sampleAnswer || 'Learners type their answer. You score it.')}</p>`}</div>
    <div class="bv2-tags"><span class="badge badge-theme-light">${svg(I.bolt)}${auto(q) ? 'Auto-scored' : 'You score it'}</span><span class="badge badge-theme-light">Read aloud ready</span></div></div></section>`;
  };
  /* Items like the ones in the test: the same standard first, then the same grade. */
  let extra = [];
  const collect = () => { const have = new Set(qs().map(q => q.stem)), near = q => (q.standard === form.standard ? 0 : 1) + (String(q.grade) === String(form.grade) ? 0 : 2); extra = pool.filter(q => !have.has(q.stem)).sort((a, b) => near(a) - near(b)); };
  const addRows = () => { const have = new Set(qs().map(q => q.stem)), t = query.trim().toLowerCase(), rows = extra.map((q, i) => [q, i]).filter(([q]) => !t || `${q.stem} ${q.standard} ${kind(q)}`.toLowerCase().includes(t)).slice(0, 30);
   return rows.map(([q, i]) => `<li><span class="bv2-grow bv2-two"><span class="text-body-base bv2-clip">${esc(q.stem)}</span>${line(q)}</span>${have.has(q.stem) ? `<span class="obk-added text-body-small font-semibold">${svg(I.check)}Added</span>` : `<button type="button" class="btn btn-outline btn-sm" data-obk-put="${i}" aria-label="Add ${esc(q.stem)}">${svg(I.plus)}Add</button>`}</li>`).join('') || '<li class="text-body-base text-muted-foreground">No items match your search.</li>'; };
  const addPage = () => `<section class="obk-page" aria-label="Add items"><div class="obk-head">${kicker('Add items', 'obk-add-title')}<button type="button" class="btn btn-secondary btn-sm" data-obk-done>Done</button></div>
   <div class="search">${svg(I.search).replace('<svg', '<svg class="search-icon"')}<input class="input search-input" type="search" placeholder="Search items" aria-label="Search items" value="${esc(query)}" data-obk-q></div>
   <p class="text-body-small text-muted-foreground">Items like the ones in this test come first</p><ul class="obk-addlist obk-scroll" role="list">${addRows()}</ul></section>`;
  const settings = () => ({attempts: 'One attempt only', results: 'After submission', questionOrder: 'As created', optionOrder: 'As created', calculator: 'Not allowed', calculatorType: 'Basic', limit: stats(form).min + ' minutes', tools: ['Read aloud'], ...(form.settings || {})});
  const settingsPage = () => {
   const s = settings(), calc = s.calculator === 'Allowed' ? s.calculatorType : 'None', id = t => 'obk-' + t.toLowerCase().replace(/\W+/g, '-');
   const tile = (icon, label, value) => `<div class="bv2-field"><span class="bv2-chip bv2-chip-white" aria-hidden="true">${svg(I[icon])}</span><div><p class="text-body-small text-muted-foreground">${label}</p><p class="text-body-base font-semibold">${esc(value)}</p></div></div>`;
   const toggle = (icon, title, sub, on, attr) => `<li class="bv2-toggle"><span class="bv2-chip" aria-hidden="true">${svg(I[icon])}</span><div class="bv2-grow"><p class="text-body-base font-semibold" id="${id(title)}">${title}</p><p class="text-body-small text-muted-foreground">${sub}</p></div>${readOnly ? `<span class="text-body-small font-semibold">${on ? 'On' : 'Off'}</span>` : `<button type="button" class="switch" role="switch" aria-checked="${on}" aria-labelledby="${id(title)}" ${attr}></button>`}</li>`;
   return `<section class="obk-page" aria-label="Test access"><div class="obk-scroll">${kicker('Test access', 'obk-access')}<div class="bv2-fields">${tile('repeat', 'Attempts', /^One/.test(s.attempts) ? '1 attempt' : s.attempts)}${tile('timer', 'Timer', s.limit === 'None' ? 'No time limit' : s.limit)}${tile('eye', 'Show scores', s.results)}${tile('link', 'Resource link', 'None')}</div>
     ${kicker('Order', 'obk-order')}<ul class="bv2-toggles">${toggle('shuffle', 'Randomise item order', 'Each learner gets a different order', s.questionOrder === 'Shuffle', 'data-obk-order="questionOrder"')}${toggle('list', 'Shuffle answer options', 'Options appear in a different order', s.optionOrder === 'Shuffle', 'data-obk-order="optionOrder"')}</ul></div>
     <div class="obk-foot">${readOnly ? '' : '<p class="text-body-small text-muted-foreground">You can change these for each class when you assign.</p>'}</div></section>
    <section class="obk-page" aria-label="Learner tools"><div class="obk-scroll">${kicker('Learner tools', 'obk-tools')}<ul class="bv2-toggles"><li class="bv2-toggle"><span class="bv2-chip" aria-hidden="true">${svg(I.calc)}</span><div class="bv2-grow"><p class="text-body-base font-semibold">Calculator</p><p class="text-body-small text-muted-foreground">One type for the whole test</p></div>${readOnly ? `<span class="text-body-small font-semibold">${calc}</span>` : `<span class="obk-calc"><label class="sr-only" for="obk-calc">Calculator</label><select class="select" id="obk-calc" data-obk-calc>${['None', 'Basic', 'Scientific', 'Graphing'].map(v => `<option${v === calc ? ' selected' : ''}>${v}</option>`).join('')}</select></span>`}</li>
     ${TOOLS.map(([t, icon, sub]) => toggle(icon, t, sub, s.tools.includes(t), `data-obk-tool="${t}"`)).join('')}</ul></div></section>`;
  };
  const corner = () => `${page > 1 ? `<button type="button" class="btn btn-outline btn-icon obk-prev" data-obk-go="-1" aria-label="Previous page">${svg(I.prev)}</button>` : ''}${page < 3 ? `<button type="button" class="btn btn-icon obk-nextpage" data-obk-go="1" aria-label="Next page">${svg(I.next)}</button>` : ''}`;
  function draw(focus, turn = 0) {
   const keep = [...d.querySelectorAll('[data-obk-items], .obk-tests, .obk-addlist')].map(e => [e.className, e.scrollTop]);
   d.innerHTML = `<div class="obk-top">${readOnly ? '' : `<button type="button" class="btn btn-inverse" data-obk-build>${svg(I.plus)}Build your own</button>`}${feedback ? '<span class="badge badge-theme-light" role="status">' + feedback + '</span>' : ''}<button type="button" class="btn btn-inverse btn-icon" data-obk-close aria-label="Close">${svg(I.x)}</button></div>
    ${page === 1 ? `<div class="obk-closed${readOnly ? ' is-single' : ''}">${readOnly ? '' : `<div class="obk-pick"><h2 class="text-body-small font-semibold">${plural(list.length, 'suggested test')}</h2><ul class="obk-tests" role="list">${list.map(row).join('')}</ul></div>`}<div class="obk-front${turn ? ' is-turning' : ''}">${cover()}${corner()}</div></div>`
     : `<div class="obk-book${turn ? ' is-turning' : ''}${turn < 0 ? ' is-back' : ''}">${page === 2 ? itemsPage() : settingsPage()}${corner()}</div>`}`;
   if (!turn) keep.forEach(([c, y]) => { const e = d.getElementsByClassName(c)[0]; if (e) e.scrollTop = y; });
   if (focus) d.querySelector(focus)?.focus({preventScroll: true});
  }
  /* Changes go to a copy for this class; the library test stays as it is. */
  function change(v) { form = {...form, settings: form.settings && {...form.settings}, ...v}; feedback = onEdit?.(form) ? 'Changes saved for this session' : 'Changes could not be saved'; }
  const setting = v => change({settings: {...form.settings, ...v}});
  d.addEventListener('click', e => {
   if (e.target === d) return d.close();
   const b = e.target.closest('button'); if (!b) return; const v = b.dataset;
   if ('obkClose' in v) d.close();
   else if ('obkBuild' in v) { const grade = cls.match(/\d+/)[0]; location.assign('CAP-T04-Setup.dc.html?' + new URLSearchParams({create: 'scratch', own: 1, from: 'overview', class: cls, grade, subject})); }
   else if (v.obkTest) { feedback = ''; form = formFor(v.obkTest); at = 0; onPick?.(form.title); draw(`[data-obk-test="${CSS.escape(form.title)}"]`); d.scrollTop = 0; }
   else if (v.obkGo) { page += Number(v.obkGo); adding = false; draw(page === 3 ? '[data-obk-go="-1"]' : `[data-obk-go="${v.obkGo}"]`, Number(v.obkGo)); if (page === 1) d.querySelector('.obk-test[aria-pressed="true"]')?.scrollIntoView({block: 'nearest'}); d.scrollTop = 0; }
   else if (v.obkItem) { at = Number(v.obkItem); adding = false; draw(`[data-obk-item="${at}"]`); }
   else if (v.obkDrop) { const i = Number(v.obkDrop); change({questions: qs().filter((_, k) => k !== i)}); at = Math.min(at > i ? at - 1 : at, qs().length - 1); draw(`[data-obk-item="${Math.min(i, qs().length - 1)}"]`); }
   else if ('obkAdd' in v) { if (adding) { adding = false; return draw('[data-obk-add]'); } collect(); query = ''; adding = true; draw('[data-obk-q]'); }
   else if ('obkDone' in v) { adding = false; draw('[data-obk-add]'); }
   else if (v.obkPut) { const {grade, ...q} = extra[v.obkPut]; change({questions: [...qs(), q]}); at = qs().length - 1; draw('[data-obk-put]'); const l = d.querySelector('[data-obk-items]'); l.scrollTop = l.scrollHeight; }
   else if (v.obkOrder) { setting({[v.obkOrder]: settings()[v.obkOrder] === 'Shuffle' ? 'As created' : 'Shuffle'}); draw(`[data-obk-order="${v.obkOrder}"]`); }
   else if (v.obkTool) { const t = settings().tools; setting({tools: t.includes(v.obkTool) ? t.filter(x => x !== v.obkTool) : [...t, v.obkTool]}); draw(`[data-obk-tool="${v.obkTool}"]`); }
   else if ('obkLearner' in v) learner(b);
  });
  d.addEventListener('input', e => { if (!e.target.matches('[data-obk-q]')) return; query = e.target.value; d.querySelector('.obk-addlist').innerHTML = addRows(); });
  d.addEventListener('change', e => { if (e.target.matches('[data-obk-calc]')) { setting(e.target.value === 'None' ? {calculator: 'Not allowed'} : {calculator: 'Allowed', calculatorType: e.target.value}); draw('[data-obk-calc]'); } });
  // The learner's view is part of the review screens, so it loads the first time it is asked for.
  const learner = b => { const open = () => window.capLearnerPreview({title: form.title, questions: qs()}, {state: {at, answers: null}, onClose: () => b.focus()});
   if (window.capLearnerPreview) return open(); const s = document.createElement('script'); s.src = 'reference-journey.js'; s.onload = open; document.head.append(s); };
  d.addEventListener('close', () => { d.remove(); ([...document.querySelectorAll('[data-ovt-edit-test], [data-ovt-view-test]')].find(x => x.offsetParent) || trigger)?.focus({preventScroll: true}); }, {once: true});
  draw(); (document.querySelector('.theme-assessments') || document.body).append(d); d.showModal();
  d.querySelector('[data-obk-go="1"]')?.focus({preventScroll: true}); d.querySelector('.obk-test[aria-pressed="true"]')?.scrollIntoView({block: 'nearest'});
 };
})();
