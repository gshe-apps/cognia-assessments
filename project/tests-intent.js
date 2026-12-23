// Intent-led Tests library (7 Dec 2026). The screen layer only: interpreting, ranking and evaluating tests is done by
// the shared intent engine (item-intent.js), the same one the Items screen uses, and the intent itself is shared with
// Items through localStorage (cogniaAssessmentIntentV1). client-connected-feedback.js renders the page and calls in here.
(function () {
  const KEY = 'cogniaAssessmentIntentV1', HANDOFF = 'capTestIntentHandoffV1';
  const state = {editing:false, draft:null, loading:false, evalId:null, askError:false, dismissed:false};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  const icons = {
    warn:svg('<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'),
    ok:svg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
    close:svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    search:svg('<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>'),
    covered:'<svg class="ib-status-icon text-success-value" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    limited:'<svg class="ib-status-icon text-warning-value" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/></svg>',
    none:'<svg class="ib-status-icon text-muted-foreground" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/></svg>',
  };
  const E = () => window.capItemIntent;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = v => { try { if (v) localStorage.setItem(KEY, JSON.stringify(Object.assign({}, v, {objective:E().objective(v), context:E().context(v)}))); else localStorage.removeItem(KEY); } catch {} };
  const intent = () => { const v = read(); return v && v.purpose ? v : null; };
  const complete = () => { const i = intent(); return !!(i && i.goal && i.grade); };
  let ctx = null;
  const pool = () => [...(window.capItemBankData?.() || []), ...ctx.forms.map(E().testAsItem)];
  const gradesFor = subject => [...new Set(pool().filter(it => !subject || it.subject === subject).map(it => it.grade))].filter(Boolean).sort((a, b) => a - b);
  const setIntent = next => {
    const v = Object.assign({purpose:'understand', text:'', goal:'', grade:'', subject:''}, intent() || {}, next);
    if (v.goal && !v.subject) v.subject = pool().find(it => E().goalOf(it) === v.goal)?.subject || '';
    if (v.grade && v.subject && !gradesFor(v.subject).includes(v.grade)) v.grade = '';
    if (v.goal && v.grade && !E().goals(pool(), v.subject, v.grade).includes(v.goal)) v.goal = '';
    write(v); state.evalId = null;
  };
  const options = (values, selected, label, placeholder) => (placeholder && !selected ? `<option value="" selected>${esc(placeholder)}</option>` : '') + values.map(v => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(label(v))}</option>`).join('');
  const field = (id, label, key, html) => `<div class="field"><label class="label" for="${id}">${label}</label><select class="select select-md" id="${id}" data-intent-field="${key}">${html}</select></div>`;
  const topicLabel = g => { const t = E().topics[g]; return t ? t.charAt(0).toUpperCase() + t.slice(1) : g; };

  // 1 and 2: one intent line (label, full-width input, Find tests beside it). Below it, how the intent was read, with
  // the context fields one click away, and a question when the grade or topic is missing.
  function intentHtml(opts = {}) {
    const i = intent(), e = E(), value = state.draft ?? i?.text ?? '';
    const examples = '';
    // 9 Dec: under the intent, how it was read; or, when the topic or grade is missing, a suggested full intent to use.
    // Subject and grade live in Filters (Find tests sets them), so there are no detail fields here.
    let below = '';
    if (i && !state.editing) {
      const s = !state.dismissed && !i.baseline && e.suggest(i, pool());
      below = i.baseline ? '<p class="text-body-small text-muted-foreground">Browse Grade ' + esc(i.grade || i.askedGrade) + ' mathematics tests to find a suitable starting point.</p>' : i.goal && i.grade ? '' : s ? e.suggestHtml(s, esc) : '';
    }
    // 15 Dec 2026: one find bar, as on Items: a search icon and one field. Find tests reads a sentence as an intent
    // (and recommends); a standard code or a word or two is a keyword search. The page passes the keyword term and the
    // filter row (subject toggle, then Grade, Standards, DOK and Type) that sits under the bar.
    const byIntent = mode() === 'intent', term = opts.term || '';
    const clearLabel = byIntent ? 'Clear intent' : 'Clear search';
    return `<section class="cap-find" aria-label="Find tests"><form class="cap-find-form" id="tests-intent-form" role="search" aria-label="Find tests" novalidate>
      <div class="cap-find-row"><div class="search search-bar ibx-search cap-find-search">${icons.search.replace('<svg', '<svg class="search-icon"')}
        <label class="sr-only" for="tests-intent-text">Describe what you want to assess, or search by keyword or standard code</label>
        <input class="input search-input" type="search" id="tests-intent-text" placeholder="Describe what you want to assess, e.g. compare fractions on a number line, or use keywords to filter" autocomplete="off" aria-invalid="${byIntent && state.askError}" aria-describedby="tests-intent-error" value="${esc(byIntent ? value : (state.draft ?? term))}">
        <span class="tooltip-wrap search-clear"><button type="button" class="btn btn-ghost btn-icon btn-sm" ${byIntent ? 'data-intent-clear' : 'data-find-clear'} aria-label="${clearLabel}">${icons.close}</button><span class="tooltip" role="tooltip">${clearLabel}</span></span>
        ${byIntent && i && i.goal && i.grade && !state.editing ? `<span class="badge badge-theme-light cap-intent-pill" title="Read as: ${esc(e.objective(i))}">${svg(T3.spark)}Intent search</span>` : ''}
      <button type="submit" class="btn btn-lg">Find tests</button></div></div>
      ${byIntent && state.askError ? '<p class="text-body-small text-destructive-value" id="tests-intent-error">Describe what you want to assess.</p>' : ''}
      ${examples}${below}
    </form>${opts.filtersHtml || ''}</section>`;
  }
  const mode = () => state.mode || 'intent';
  const isKeywords = text => !!text && (/^\d{1,2}\.[a-z]{1,4}(\.[a-z0-9]{1,3})*$/i.test(text) || text.split(/\s+/).length <= 2);

  // Test cards: one premium card for every list (library, My tests and matches), so the library reads as one product.
  const folder = '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>';
  function suitability(p) {
    const e=p.ev, full=e.covered.length===e.rows.length&&!e.limited.length;
    const ready=full&&p.stdStatus==='covered'&&p.dokFit==='covered'&&e.gradeMatch;
    const reasons=[!e.gradeMatch?'Different grade':null,p.stdStatus!=='covered'?'Standard differs':null,p.dokFit!=='covered'?'Review cognitive demand':null,e.missing.length?'Missing focus areas':e.limited.length?'Limited evidence':null].filter(Boolean);
    return {ready,reasons,label:ready?'Ready to use':'Review before use'};
  }
  function tile(f, opts) {
    const questions=f.questions||f.items||[], qs=questions.length, ev=opts.ev;
    const eye=svg('<circle cx="12" cy="12" r="3"/><path d="M2.1 12a10.8 10.8 0 0 1 19.8 0 10.8 10.8 0 0 1-19.8 0Z"/>');
    const layers=svg('<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>');
    const target=svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>');
    const pencil=svg('<path d="m16 3 5 5-12 12-6 1 1-6Z"/><path d="m14 5 5 5"/>');
    const levels=[...new Set(questions.map(q=>Number(q.dok||E().qDok(q))))].filter(x=>x>=1&&x<=4).sort((a,b)=>a-b);
    const dok=levels.length?'DOK '+(levels.length>1&&levels.every((x,k)=>x===levels[0]+k)?levels[0]+'–'+levels.at(-1):levels.join(', ')):'DOK not recorded';
    const matched=ev?Math.min(qs,new Set(ev.rows.flatMap(r=>r.items||[])).size):0;
    const mo=ev&&typeof matchOf==='function'?matchOf(f,ev):null,matchPct=mo?mo.pct:qs?Math.round(100*matched/qs):0;
    const lifecycle=f.lifecycle||'Ready', draft=lifecycle==='Draft'&&!f.readOnly, editDraft=draft&&!opts.forcePreview, subject=({Mathematics:'Math',English:'ELA'}[f.subject]||f.subject||'');
    const info='<div class="cap-test-card-facts'+(ev?' is-match':'')+'"><span>'+layers+' '+qs+' '+(qs===1?'item':'items')+'</span><span class="separator" aria-hidden="true"></span><span>'+target+' '+esc(dok)+'</span></div>';
    return `<li><article class="card${state.evalId===f.id?' card-selected':''}" aria-labelledby="tests-tile-${esc(f.id)}"><div class="card-content cap-test-compact${ev?' cap-test-intent-card':''}">
      <div class="cap-test-card-top"><span class="text-body-small text-muted-foreground">${f.banked?(f.readOnly?'Saved test (read-only)':'Created by me'):'Cognia (read-only)'}</span><span class="badge badge-${draft?'warning':'success'}"><span class="cap-test-status-dot" aria-hidden="true"></span>${esc(lifecycle)}</span></div>
      <div class="cap-test-card-title"><h3 class="text-subheading font-semibold" id="tests-tile-${esc(f.id)}">${esc(f.title)}</h3><p class="text-body-small text-muted-foreground">${['Grade '+f.grade,subject,f.standard].filter(Boolean).map(esc).join(', ')}</p></div>
      ${ev?`<div class="cap-test-match-detail" data-match-tone="${matchPct>=80?'success':matchPct>=50?'warning':'destructive'}"><div class="cap-test-match-head"><strong>${matchPct}%</strong><span class="text-body-base text-muted-foreground">intent match</span></div><div class="cap-test-segments" role="img" aria-label="${matchPct}% of items match your intent">${Array.from({length:qs},(_,k)=>'<span class="'+(k<matched?'is-match':'')+'"></span>').join('')}</div><p class="text-body-small text-muted-foreground">${(mo?gapText(mo):[qs-matched?(qs-matched)+(qs-matched===1?' item missing':' items missing'):'Everything matches']).map((g,k)=>k?`<span class="cap-tcard-sep">${esc(g)}</span>`:esc(g)).join('')}</p></div><div class="separator"></div>${info}`:` ${info}`}
      <button type="button" class="btn btn-ghost bg-secondary" ${editDraft?'data-use-banked':'data-eval-test'}="${esc(f.id)}" aria-label="${editDraft?'Continue editing':'Preview'} ${esc(f.title)}">${editDraft?pencil:eye} ${editDraft?'Continue editing':'Preview test'}</button>
    </div></article></li>`;
  }

  // 18 Dec: Test library cards (third mock-ups). A soft band with the test type and a pill (the status, or the intent
  // match with one bar segment per item), then the title, grade, standards and DOK, the question types (or why it
  // matches), and the items, minutes, preview and Assign. Used on the Tests page only; the setup dialog keeps tile().
  const T3 = {
    layers:'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', eye:'<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    spark:'<path d="M12 3c.5 4.5 2.5 6.5 7 7-4.5.5-6.5 2.5-7 7-.5-4.5-2.5-6.5-7-7 4.5-.5 6.5-2.5 7-7Z"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    pencil:'<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>'
  };
  const TYPE_ICON = {'Multiple choice':'<rect width="16" height="16" x="4" y="4" rx="2"/><path d="m9 12 2 2 4-4"/>', 'Fraction input':'<path d="M5 12h14"/><path d="M12 5v4"/><path d="M9 19l3-4 3 4"/>',
    'Written response':T3.pencil, 'Number line':'<path d="M3 12h18"/><path d="M7 9v6M12 9v6M17 9v6"/>'};
  const typeOf = q => { const t = String(q.type || q.format || 'Multiple choice'); return /text|written|essay|short|explain/i.test(t) ? 'Written response' : /fraction/i.test(t) ? 'Fraction input' : /line|plot/i.test(t) ? 'Number line' : 'Multiple choice'; };
  const kindOf = (f, n) => f.kind || (/warm/i.test(f.title) ? 'Warm-up' : /unit|end of/i.test(f.title) ? 'Unit test' : n <= 3 ? 'Exit ticket' : n <= 5 ? 'Quick check' : n <= 7 ? 'Practice set' : 'Unit test');
  /* 20 Dec (designer): the line under the % says what is missing (items, then grade, standard or thinking level),
     so it never reads "4 of 4 items match" next to 70%. */
  function gapText(m) {
    const lost = m.qs - m.matched, parts = [];
    if (lost > 0) parts.push(lost + (lost === 1 ? ' item missing' : ' items missing'));
    parts.push(...(m.gaps || []));
    return parts.length ? parts : ['Everything matches'];
  }
  window.capTestGapText = gapText;
  function matchOf(f, ev) {
    const qs = (f.questions || f.items || []).length, m = ev ? Math.min(qs, new Set(ev.rows.flatMap(r => r.items || [])).size) : 0, base = qs ? 100 * m / qs : 0;
    // 18 Dec: 100% only when everything fits. Each part that doesn't (grade, standard, thinking level) takes 10% off.
    let gaps = []; if (ev && intent()) { const p = E().profile(intent(), f); gaps = [[!p.ev.gradeMatch, 'Different grade'], [p.stdStatus !== 'covered', 'Standard partly covered'], [p.dokFit !== 'covered', 'Thinking level differs']].filter(x => x[0]).map(x => x[1]); }
    return {qs, matched:m, misses:gaps.length, gaps, pct:Math.round(base * (1 - 0.1 * gaps.length))};
  }
  function reasonOf(ev, m) {
    const lower = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    if (!ev.gradeMatch) return 'Written for Grade ' + ev.test.grade;
    if (m.matched === m.qs && ev.covered.length) return cap(lower(ev.covered[0]));
    if (ev.missing.length) return 'Misses ' + lower(ev.missing[0]);
    if (ev.limited.length) return 'Only one item on ' + lower(ev.limited[0]);
    return ev.covered.length ? cap(ev.covered.slice(0, 2).map(lower).join(' and ')) : m.matched === m.qs ? 'Every item fits your intent' : '';
  }
  function tile3(f, opts = {}) {
    const questions = f.questions || f.items || [], ev = opts.ev, m = matchOf(f, ev), qs = m.qs;
    const levels = [...new Set(questions.map(q => Number(q.dok || E().qDok(q))))].filter(x => x >= 1 && x <= 4).sort((a, b) => a - b);
    const dok = levels.length ? 'DOK ' + (levels.length > 1 ? levels[0] + '–' + levels.at(-1) : levels[0]) : '';
    const stds = [...new Set([f.standard, ...questions.map(q => q.standard)].filter(Boolean))].slice(0, 2);
    const minutes = parseInt(f.duration, 10) || Math.max(5, questions.reduce((n, q) => n + (typeOf(q) === 'Written response' ? 5 : 2), 0));
    const lifecycle = f.lifecycle || 'Ready', draft = lifecycle === 'Draft' && !f.readOnly, weak = ev && m.pct < 75;
    const types = [...new Set(questions.map(typeOf))];
    const id = 'tests-tile-' + esc(f.id);
    const body = ev ? `<p class="text-body-base text-muted-foreground cap-tcard-why"><span class="icf-status ${m.pct === 100 ? 'is-ok' : 'is-warn'} cap-tcard-status" aria-hidden="true">${svg(m.pct === 100 ? '<path d="M20 6 9 17l-5-5"/>' : '<path d="M12 7v6"/><path d="M12 17h.01"/>')}</span><span>${gapText(m).map((g, k) => k ? `<span class="cap-tcard-sep">${esc(g)}</span>` : `<span class="font-semibold cap-tcard-strong">${esc(g)}</span>`).join('')}</span></p>`
      : `<div class="cap-tcard-types">${types.map(t => `<span class="cap-tcard-type" title="${t}">${svg(TYPE_ICON[t])}</span>`).join('')}<span class="text-body-base text-muted-foreground">${types.length > 2 ? types.length + ' question types' : types.map((t, k) => k ? `<span class="cap-tcard-sep">${t}</span>` : t).join('')}</span></div>`;
    const action = draft && !opts.forcePreview ? `<button type="button" class="btn btn-secondary btn-sm cap-tcard-assign" data-use-banked="${esc(f.id)}" aria-label="Continue editing ${esc(f.title)}">Continue editing</button>`
      : `<button type="button" class="btn btn-secondary btn-sm cap-tcard-assign cap-tcard-previewbtn" data-eval-test="${esc(f.id)}" aria-label="Preview ${esc(f.title)}">${svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')}Preview</button>`;
    // 18 Dec: ready tests get one Preview button (Assign lives in the preview); drafts keep the icon preview and Continue editing.
    const eye = draft && !opts.forcePreview ? `<span class="tooltip-wrap cap-tcard-eye"><button type="button" class="btn btn-secondary btn-icon btn-sm" data-eval-test="${esc(f.id)}" aria-label="Preview ${esc(f.title)}">${svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')}</button><span class="tooltip" role="tooltip">Preview</span></span>` : '';
    return `<li><article class="card cap-tcard${opts.top ? ' is-top' : ''}${weak ? ' is-weak' : ''}${state.evalId === f.id ? ' card-selected' : ''}" aria-labelledby="${id}">
      <div class="cap-tcard-band"><div class="cap-tcard-bandrow"><span class="text-body-base font-semibold">${esc(kindOf(f, qs))}</span><span class="cap-tcard-pill text-body-base${ev && !weak ? ' font-semibold' : ''}">${ev ? m.pct + '% match' : esc(draft ? 'Draft' : lifecycle)}</span></div></div>
      <div class="card-content cap-tcard-body"><div class="cap-tcard-copy"><h3 class="text-body-base font-semibold" id="${id}">${esc(f.title)}</h3><p class="text-body-small text-muted-foreground cap-tcard-meta">${['Grade ' + f.grade, ...stds, dok].filter(Boolean).map((x, k) => k ? `<span class="cap-tcard-sep">${esc(x)}</span>` : esc(x)).join('')}</p></div>
        ${body}
        <div class="cap-tcard-foot"><span class="text-body-small text-muted-foreground">${svg(T3.layers)}${qs} ${qs === 1 ? 'item' : 'items'}</span>
          ${eye}${action}</div>
      </div></article></li>`;
  }

  // 3 and 4: recommended tests, the overall match summary and the evaluation panel.
  function recommended(list) {
    const i = intent(), r = E().rankTests(i, list);
    const ranked = r.matches.map(ev => [ev, matchOf(ev.test, ev)]).sort((x, y) => y[1].pct - x[1].pct);
    const fits = ranked.some(([, m]) => m.pct === 100), close = ranked.find(([ev, m]) => m.matched === m.qs && m.misses === 1 && !ev.gradeMatch);
    const info = '<svg class="cap-strip-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
    const action = close ? `<button type="button" class="btn btn-link btn-sm cap-strip-act" data-intent-grade="${esc(close[0].test.grade)}">Update intent to Grade ${esc(close[0].test.grade)}</button>` : '<button type="button" class="btn btn-link btn-sm cap-strip-act" data-create-test data-intent-create>Build from items</button>';
    const summary = state.reviewDismissed || fits || !r.matches.length ? (r.matches.length ? '' : `<div class="cap-suggest-line" role="status">${info}<span class="text-body-small cap-suggest-text"><span class="font-semibold">No test on this topic yet.</span> ${esc(r.summary || '')}</span><span class="cap-suggest-acts"><button type="button" class="btn btn-link btn-sm cap-strip-act" data-create-test data-intent-create>Build from items</button></span></div>`)
      : `<div class="cap-suggest-line" role="status">${info}<span class="text-body-small cap-suggest-text"><span class="font-semibold">No test fully fits your intent.</span> Check the standards and thinking required before you assign.</span><span class="cap-suggest-acts">${action}<button type="button" class="btn btn-ghost btn-sm cap-strip-dismiss" data-dismiss-review>Dismiss</button></span><span class="text-body-small text-muted-foreground cap-strip-meta">${r.matches.length} ${r.matches.length === 1 ? 'test' : 'tests'}<span class="cap-tcard-sep">Sorted by match</span></span></div>`;
    const cards = ranked.map(([ev], k) => tile3(ev.test, {ev, top:k === 0})).join('');
    return {summary:'', alert:summary, cards, count:r.matches.length, empty:!r.matches.length};
  }
  function card(ev) { return tile(ev.test, {ev}); }
  function evaluation(list) {
    const f = state.evalId && list.find(t => t.id === state.evalId);
    if (!f) return '';
    if (!complete() || f.banked) return `<section class="card tests-eval" id="tests-eval"><div class="card-content ib-intent-content"><div class="ib-summary-head"><h2 class="text-body-base font-semibold" id="tests-eval-title">${esc(f.title)}</h2><button class="btn btn-ghost btn-icon" data-eval-close aria-label="Close test preview">${icons.close}</button></div><p class="text-body-small text-muted-foreground">Grade ${esc(f.grade)} &nbsp; ${esc(f.subject)}</p><p class="text-body-small">${esc(f.description||'')}</p><dl class="ib-preview-details"><div><dt>Standard</dt><dd>${esc(f.standard||'Not recorded')}</dd></div><div><dt>Difficulty</dt><dd>DOK ${esc(f.dok||'Not recorded')}</dd></div><div><dt>Items</dt><dd>${(f.questions||f.items||[]).length}</dd></div></dl><h3 class="text-body-base font-semibold">Items</h3><div class="item-group item-group-divided">${(f.questions||f.items||[]).map((q,k)=>`<div class="item text-body-small">${k+1}. ${esc(q.stem||q.prompt||q.question||q.title||'Item')}</div>`).join('')}</div><div class="ib-preview-actions"><a class="btn" href="${esc(ctx.testUrl(f.id))}">Open full test</a></div></div></section>`;
    const p=E().profile(intent(),f), ev=p.ev, fit=suitability(p), tone=fit.ready?'alert-success':'alert-warning';
    const status = r => r.status === 'covered' ? 'Covered by ' + r.n + ' items' : r.status === 'limited' ? 'Limited evidence, 1 item' : 'Not covered';
    return `<section class="card tests-eval" id="tests-eval" aria-labelledby="tests-eval-title"><div class="card-content ib-intent-content">
      <div class="ib-summary-head"><div class="ib-summary-copy"><p class="text-body-small text-muted-foreground">Test preview</p><h2 class="text-body-base font-semibold" id="tests-eval-title">${esc(f.title)}</h2></div><button type="button" class="btn btn-ghost btn-icon" data-eval-close aria-label="Close test evaluation">${icons.close}</button></div>
      <div class="alert ${tone}">${fit.ready?icons.ok:icons.warn}<div class="alert-title">${fit.label}</div><div class="alert-description">${esc(fit.ready?'Focus, standard, evidence and cognitive demand match your intent.':fit.reasons.join('; ')+'.')}</div></div>
      <div class="ib-summary-copy"><h3 class="text-body-small font-semibold">What it measures</h3><p class="text-body-small">${esc(ev.measures)}</p></div>
      <div class="ib-summary-copy"><h3 class="text-body-small font-semibold">Why it’s relevant</h3><p class="text-body-small">${esc(ev.why)}</p></div>
      ${E().coverageHtml(E().profile(intent(), f), esc, {covered:icons.covered, limited:icons.limited, none:icons.none})}
      ${ev.gap ? `<div class="ib-summary-copy"><h3 class="text-body-small font-semibold">What it may miss</h3><p class="text-body-small">${esc(ev.gap)}</p></div>` : ''}
      <dl class="ib-preview-details"><div><dt class="text-body-small text-muted-foreground">Grade and subject</dt><dd class="text-body-small">Grade ${esc(f.grade)} ${esc(f.subject)}</dd></div><div><dt class="text-body-small text-muted-foreground">Items and points</dt><dd class="text-body-small">${ev.questions} items, ${ev.marks} points</dd></div><div><dt class="text-body-small text-muted-foreground">Evidence it gives</dt><dd class="text-body-small">${esc(ev.formats)}</dd></div><div><dt class="text-body-small text-muted-foreground">Difficulty</dt><dd class="text-body-small">${esc(ev.difficulty || 'Not recorded')}</dd></div><div><dt class="text-body-small text-muted-foreground">Standard</dt><dd class="text-body-small">${esc(f.standard)} ${esc(E().stdTitles[f.standard] || '')}</dd></div><div><dt class="text-body-small text-muted-foreground">Duration</dt><dd class="text-body-small">Not recorded</dd></div></dl>
      <p class="text-body-small text-muted-foreground">Coverage is matched from each item’s wording and format. It shows what the test asks about, not how well it measures it.${f.demo ? ' This is a demonstration test.' : ''}</p>
      <div class="ib-preview-actions"><a class="btn btn-ghost" href="${esc(ctx.testUrl(f.id,true))}">View items</a><a class="btn btn-ghost" href="CAP-T12-QuestionLibrary.dc.html" data-find-items>Find more items</a><button class="btn btn-outline" data-save-preview-test="${esc(f.id)}">Save for later</button><button type="button" class="btn" data-start-form="${esc(f.id)}" data-intent-use="${esc(f.id)}">Use test</button></div>
    </div></section>`;
  }

  // Passes the intent, the chosen test and its coverage and gaps on to the next step.
  function handoff(mode, id) {
    const i = intent(), f = id && ctx.forms.find(t => t.id === id), ev = f && complete() ? E().evaluateTest(i, f) : null;
    try { localStorage.setItem(HANDOFF, JSON.stringify({mode, testId:id || null, intent:i ? Object.assign({}, i, {objective:E().objective(i)}) : null, coverage:ev ? ev.rows : null, gaps:ev ? ev.missing.concat(ev.limited) : null, at:new Date().toISOString()})); } catch {}
  }
  function focusIntent() { requestAnimationFrame(() => document.getElementById('tests-intent-text')?.focus()); }

  function bind(root) {
    if (root.dataset.intentBound) return; root.dataset.intentBound = '1';
    root.addEventListener('submit', e => {
      if (e.target.id !== 'tests-intent-form') return; e.preventDefault();
      const text = (document.getElementById('tests-intent-text')?.value || '').trim();
      // A standard code or a word or two filters by keyword; anything longer is read as an intent.
      if (ctx.personal || isKeywords(text) || (!text && mode() === 'keywords')) {
        if (text && intent()) write(null);
        Object.assign(state, {mode:text ? 'keywords' : 'intent', draft:null, askError:false, evalId:null, dismissed:false});
        ctx.setTerm?.(text, true); if (text) ctx.applyFilters?.(null); if (!ctx.personal) ctx.leaveRecommended(); ctx.rerender(); focusIntent(); return;
      }
      state.mode = 'intent'; ctx.setTerm?.('', true);
      if (!text) { state.askError = true; ctx.rerender(); focusIntent(); return; }
      const overviewGrade = state.overviewGrade;
      state.overviewGrade = null;
      const hasGrade = /grade\s*\d{1,2}|\d{1,2}(?:st|nd|rd|th)[ -]grade/i.test(text);
      const parsed = E().interpret(overviewGrade && !hasGrade ? 'Grade ' + overviewGrade + ' ' + text : text, pool());
      const isBaseline = /^grade\s*\d{1,2} mathematics baseline$/i.test(text);
      write(Object.assign({goal:'', grade:'', subject:''}, parsed, {text, baseline:isBaseline}));
      ctx.applyFilters?.(intent(), overviewGrade ? (parsed.grade || parsed.askedGrade || overviewGrade) : isBaseline ? (parsed.grade || parsed.askedGrade) : '');
      Object.assign(state, {editing:false, draft:null, askError:false, loading:true, evalId:null, dismissed:false, reviewDismissed:false});
      ctx.useRecommended(); ctx.rerender();
      setTimeout(() => { state.loading = false; ctx.rerender(); }, 450);
    });
    root.addEventListener('input', e => { if (e.target.id !== 'tests-intent-text') return; state.draft = e.target.value; });
    const overviewParams = new URLSearchParams(location.search);
    const overviewQuery = overviewParams.get('intent');
    if (overviewQuery && !state.overviewQueryHandled) {
      state.overviewQueryHandled = true;
      const grade = overviewParams.get('grade');
      state.overviewGrade = /^[4-8]$/.test(grade || '') ? grade : null;
      queueMicrotask(() => { const field = document.getElementById('tests-intent-text'); if (field) { field.value = overviewQuery; field.form.requestSubmit(); } });
    }
    root.addEventListener('change', e => { if (e.target.id === 'tests-sort') { state.sort = e.target.value; ctx.rerender(); document.getElementById('tests-sort')?.focus(); } });
    root.addEventListener('change', e => { const k = e.target.dataset?.intentField; if (!k) return; setIntent({[k]:e.target.value}); ctx.applyFilters?.(intent()); ctx.useRecommended(); ctx.rerender(); document.getElementById(e.target.id)?.focus(); });
    root.addEventListener('click', e => {
      const t = e.target.closest('button, a'); if (!t) return;
      if (t.dataset.intentGrade) { const i = intent(); if (!i) return; const g = t.dataset.intentGrade; write(Object.assign({}, i, {grade:g, text:(i.text || '').replace(/grade\s*\d{1,2}/i, 'Grade ' + g)})); ctx.applyFilters?.(intent()); Object.assign(state, {evalId:null, reviewDismissed:false}); ctx.useRecommended(); ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-dismiss-review')) { state.reviewDismissed = true; ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-intent-refine')) { const f = document.getElementById('tests-intent-text'); if (f) { f.focus(); f.select(); } return; }
      if (t.hasAttribute('data-find-clear')) { Object.assign(state, {mode:'intent', draft:''}); ctx.setTerm?.('', true); ctx.rerender(); focusIntent(); return; }
      if (t.dataset.intentExample != null) { state.draft = t.dataset.intentExample; const f = document.getElementById('tests-intent-text'); if (f) { f.value = state.draft; f.focus(); f.setSelectionRange(f.value.length, f.value.length); } return; }
      if (t.hasAttribute('data-use-suggestion')) { const sg = E().suggest(intent(), pool()); if (!sg) return; write(sg.intent); ctx.applyFilters?.(intent()); Object.assign(state, {draft:null, dismissed:false, evalId:null}); ctx.useRecommended(); ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-dismiss-suggestion')) { state.dismissed = true; ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-intent-adjust')) { state.adjust = !state.adjust; ctx.rerender(); requestAnimationFrame(() => document.querySelector('[data-intent-adjust]')?.focus()); return; }
      if (t.hasAttribute('data-intent-edit')) { state.editing = false; state.adjust = true; ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-intent-cancel')) { Object.assign(state, {editing:false, draft:null, askError:false}); ctx.rerender(); return; }
      if (t.hasAttribute('data-intent-clear')) { write(null); Object.assign(state, {editing:false, draft:'', evalId:null, dismissed:false}); ctx.applyFilters?.(null); ctx.leaveRecommended(); ctx.rerender(); focusIntent(); return; }
      if (t.dataset.evalTest) { e.preventDefault(); e.stopPropagation(); if(t.closest('#form-results')) { location.href=ctx.testUrl(t.dataset.evalTest,!!t.closest('article')?.querySelector('.cap-test-match-detail, .cap-tcard-why')); return; } state.evalId = state.evalId === t.dataset.evalTest ? null : t.dataset.evalTest; ctx.redraw(); requestAnimationFrame(() => document.getElementById('tests-eval-title')?.closest('.tests-eval')?.querySelector('[data-eval-close]')?.focus()); return; }
      if (t.hasAttribute('data-eval-close')) { const id = state.evalId; state.evalId = null; ctx.redraw(); requestAnimationFrame(() => root.querySelector(`[data-eval-test="${CSS.escape(id)}"]`)?.focus()); return; }
      if (t.hasAttribute('data-find-items')) { handoff('find-items'); return; }
      if (t.hasAttribute('data-intent-create')) { handoff('create'); return; }
      if (t.dataset.intentUse) { handoff('use', t.dataset.intentUse); return; }
      if (t.dataset.adaptTest) { handoff('adapt', t.dataset.adaptTest); window.capStartForm?.(t.dataset.adaptTest); }
    }, true);
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && state.evalId) { const id = state.evalId; state.evalId = null; ctx.redraw(); requestAnimationFrame(() => root.querySelector(`[data-eval-test="${CSS.escape(id)}"]`)?.focus()); } });
  }

  window.capTestsIntent = {state, mode, intent, complete, intentHtml, recommended, evaluation, bind, tile, tile3, setContext:c => { ctx = c; }};
})();
