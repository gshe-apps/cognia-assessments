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
    sparkles:svg('<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>'),
    chevron:svg('<path d="m6 9 6 6 6-6"/>'),
    check:svg('<path d="M20 6 9 17l-5-5"/>'),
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
      below = i.baseline ? '<p class="text-body-small text-muted-foreground">Browse Grade ' + esc(i.grade || i.askedGrade) + ' mathematics tests to find a suitable starting point.</p>' : i.goal && i.grade ? i.text === e.objective(i) ? '' : `<p class="text-body-small text-muted-foreground">Read as: ${esc(e.objective(i))}</p>` : s ? e.suggestHtml(s, esc) : '';
    }
    // 15 Dec 2026: one find bar, as on Items. The mode menu where the search icon was switches between Intent
    // (Find tests recommends) and Keywords (a live keyword or standard code search). The page passes the keyword
    // term and the filter row (subject toggle, then Grade, Standards, DOK and Type) that sits under the bar.
    const byIntent = mode() === 'intent', term = opts.term || '';
    const modes = [['intent', 'Intent', 'Describe what you want to assess'], ['keywords', 'Keywords', 'Search by keyword or standard code']];
    const clearLabel = byIntent ? 'Clear intent' : 'Clear search';
    return `<section class="cap-find" aria-label="Find tests"><form class="cap-find-form" id="tests-intent-form" role="search" aria-label="Find tests" novalidate>
      <div class="cap-find-row"><div class="search search-lg cap-find-search" data-mode="${mode()}">
        <div class="dropdown cap-find-mode"><button type="button" class="btn btn-ghost btn-sm" aria-haspopup="menu" aria-expanded="false" aria-label="Search by ${byIntent ? 'Intent' : 'Keywords'}. Change search mode">${byIntent ? icons.sparkles : icons.search}<span>${byIntent ? 'Intent' : 'Keywords'}</span>${icons.chevron}</button>
          <div class="menu" role="menu" aria-label="Search mode" hidden>${modes.map(([id, label, hint]) => `<button type="button" class="menu-item" role="menuitemradio" tabindex="-1" aria-checked="${mode() === id}" data-find-mode="${id}"><span class="cap-find-mode-copy"><span class="font-semibold">${label}</span><span class="text-muted-foreground">${hint}</span></span>${mode() === id ? icons.check.replace('<svg', '<svg class="menu-item-check"') : ''}</button>`).join('')}</div></div>
        <label class="sr-only" for="tests-intent-text">${byIntent ? 'Describe what you want to assess' : 'Search by keyword or standard code'}</label>
        <input class="input search-input" type="search" id="tests-intent-text" placeholder="${byIntent ? 'Describe what you want to assess, e.g. compare fractions on a number line' : 'Enter a keyword or standard code, e.g. 5.NF.A.1'}" autocomplete="off" aria-invalid="${byIntent && state.askError}" aria-describedby="tests-intent-error" value="${esc(byIntent ? value : term)}">
        <span class="tooltip-wrap search-clear"><button type="button" class="btn btn-ghost btn-icon btn-sm" ${byIntent ? 'data-intent-clear' : 'data-find-clear'} aria-label="${clearLabel}">${icons.close}</button><span class="tooltip" role="tooltip">${clearLabel}</span></span>
      </div><button type="submit" class="btn btn-lg">Find tests</button></div>
      ${byIntent && state.askError ? '<p class="text-body-small text-destructive-value" id="tests-intent-error">Describe what you want to establish.</p>' : ''}
      ${examples}${below}
    </form>${opts.filtersHtml || ''}</section>`;
  }
  const mode = () => state.mode || 'intent';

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
    const matchPct=qs?Math.round(100*matched/qs):0;
    const lifecycle=f.lifecycle||'Ready', draft=lifecycle==='Draft'&&!f.readOnly, editDraft=draft&&!opts.forcePreview, subject=({Mathematics:'Math',English:'ELA'}[f.subject]||f.subject||'');
    const info='<div class="cap-test-card-facts'+(ev?' is-match':'')+'"><span>'+layers+' '+qs+' '+(qs===1?'item':'items')+'</span><span class="separator" aria-hidden="true"></span><span>'+target+' '+esc(dok)+'</span></div>';
    return `<li><article class="card${state.evalId===f.id?' card-selected':''}" aria-labelledby="tests-tile-${esc(f.id)}"><div class="card-content cap-test-compact${ev?' cap-test-intent-card':''}">
      <div class="cap-test-card-top"><span class="text-body-small text-muted-foreground">${f.banked?(f.readOnly?'Saved test (read-only)':'Created by me'):'Cognia (read-only)'}</span><span class="badge badge-${draft?'warning':'success'}"><span class="cap-test-status-dot" aria-hidden="true"></span>${esc(lifecycle)}</span></div>
      <div class="cap-test-card-title"><h3 class="text-subheading font-semibold" id="tests-tile-${esc(f.id)}">${esc(f.title)}</h3><p class="text-body-small text-muted-foreground">${['Grade '+f.grade,subject,f.standard].filter(Boolean).map(esc).join(', ')}</p></div>
      ${ev?`<div class="cap-test-match-detail" data-match-tone="${matchPct>=80?'success':matchPct>=50?'warning':'destructive'}"><div class="cap-test-match-head"><strong>${matchPct}%</strong><span class="text-body-base text-muted-foreground">intent match</span></div><div class="cap-test-segments" role="img" aria-label="${matchPct}% of items match your intent">${Array.from({length:qs},(_,k)=>'<span class="'+(k<matched?'is-match':'')+'"></span>').join('')}</div><p class="text-body-small text-muted-foreground">${matched} of ${qs} items match</p></div><div class="separator"></div>${info}`:` ${info}`}
      <button type="button" class="btn btn-ghost bg-secondary" ${editDraft?'data-use-banked':'data-eval-test'}="${esc(f.id)}" aria-label="${editDraft?'Continue editing':'Preview'} ${esc(f.title)}">${editDraft?pencil:eye} ${editDraft?'Continue editing':'Preview test'}</button>
    </div></article></li>`;
  }

  // 3 and 4: recommended tests, the overall match summary and the evaluation panel.
  function recommended(list) {
    const i = intent(), r = E().rankTests(i, list);
    const summary = r.matches.some(ev=>suitability(E().profile(i,ev.test)).ready) ? '' : `<div class="alert ${r.matches.length ? 'alert-warning' : 'alert-info'}" role="status">${icons.warn}<div class="alert-title">${r.matches.length ? 'Review suitability before choosing a test' : 'No test on this topic yet'}</div><div class="alert-description ib-alert-body"><p class="text-body-small">${esc(r.matches.length?"Focus coverage alone does not confirm suitability. Check the standard, evidence and required thinking.":r.summary)}</p><div class="ib-inline-actions">${r.matches.length ? `<button type="button" class="btn btn-outline btn-sm" data-eval-test="${esc(r.matches[0].test.id)}">Adapt the closest test</button>` : ''}<a class="btn btn-outline btn-sm" href="CAP-T12-QuestionLibrary.dc.html" data-find-items>Find items</a><button type="button" class="btn btn-outline btn-sm" data-create-test data-intent-create>Create a new test</button><button type="button" class="btn btn-ghost btn-sm" data-intent-edit>Refine your intent</button></div></div></div>`;
    const cards = r.matches.map(ev => card(ev)).join('');
    return {summary, cards, count:r.matches.length, empty:!r.matches.length};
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
      if (mode() === 'keywords') { focusIntent(); return; }
      const text = (document.getElementById('tests-intent-text')?.value || '').trim();
      if (!text) { state.askError = true; ctx.rerender(); focusIntent(); return; }
      const overviewGrade = state.overviewGrade;
      state.overviewGrade = null;
      const hasGrade = /grade\s*\d{1,2}|\d{1,2}(?:st|nd|rd|th)[ -]grade/i.test(text);
      const parsed = E().interpret(overviewGrade && !hasGrade ? 'Grade ' + overviewGrade + ' ' + text : text, pool());
      const isBaseline = /^grade\s*\d{1,2} mathematics baseline$/i.test(text);
      write(Object.assign({goal:'', grade:'', subject:''}, parsed, {text, baseline:isBaseline}));
      ctx.applyFilters?.(intent(), overviewGrade ? (parsed.grade || parsed.askedGrade || overviewGrade) : isBaseline ? (parsed.grade || parsed.askedGrade) : '');
      Object.assign(state, {editing:false, draft:null, askError:false, loading:true, evalId:null, dismissed:false});
      ctx.useRecommended(); ctx.rerender();
      setTimeout(() => { state.loading = false; ctx.rerender(); }, 450);
    });
    root.addEventListener('input', e => { if (e.target.id !== 'tests-intent-text') return; if (mode() === 'keywords') ctx.setTerm?.(e.target.value); else state.draft = e.target.value; });
    const overviewParams = new URLSearchParams(location.search);
    const overviewQuery = overviewParams.get('intent');
    if (overviewQuery && !state.overviewQueryHandled) {
      state.overviewQueryHandled = true;
      const grade = overviewParams.get('grade');
      state.overviewGrade = /^[4-8]$/.test(grade || '') ? grade : null;
      queueMicrotask(() => { const field = document.getElementById('tests-intent-text'); if (field) { field.value = overviewQuery; field.form.requestSubmit(); } });
    }
    root.addEventListener('change', e => { const k = e.target.dataset?.intentField; if (!k) return; setIntent({[k]:e.target.value}); ctx.applyFilters?.(intent()); ctx.useRecommended(); ctx.rerender(); document.getElementById(e.target.id)?.focus(); });
    root.addEventListener('click', e => {
      const t = e.target.closest('button, a'); if (!t) return;
      if (t.dataset.findMode) { const next = t.dataset.findMode; if (next !== mode()) { state.mode = next; state.askError = false; if (next === 'intent') ctx.setTerm?.('', true); ctx.rerender(); } else { const menu = t.closest('.menu'); if (menu) menu.hidden = true; } focusIntent(); return; }
      if (t.dataset.intentExample != null) { state.draft = t.dataset.intentExample; const f = document.getElementById('tests-intent-text'); if (f) { f.value = state.draft; f.focus(); f.setSelectionRange(f.value.length, f.value.length); } return; }
      if (t.hasAttribute('data-use-suggestion')) { const sg = E().suggest(intent(), pool()); if (!sg) return; write(sg.intent); ctx.applyFilters?.(intent()); Object.assign(state, {draft:null, dismissed:false, evalId:null}); ctx.useRecommended(); ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-dismiss-suggestion')) { state.dismissed = true; ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-intent-adjust')) { state.adjust = !state.adjust; ctx.rerender(); requestAnimationFrame(() => document.querySelector('[data-intent-adjust]')?.focus()); return; }
      if (t.hasAttribute('data-intent-edit')) { state.editing = false; state.adjust = true; ctx.rerender(); focusIntent(); return; }
      if (t.hasAttribute('data-intent-cancel')) { Object.assign(state, {editing:false, draft:null, askError:false}); ctx.rerender(); return; }
      if (t.hasAttribute('data-intent-clear')) { write(null); Object.assign(state, {editing:false, draft:'', evalId:null, dismissed:false}); ctx.applyFilters?.(null); ctx.leaveRecommended(); ctx.rerender(); focusIntent(); return; }
      if (t.dataset.evalTest) { e.preventDefault(); e.stopPropagation(); if(t.closest('#form-results')) { location.href=ctx.testUrl(t.dataset.evalTest,!!t.closest('article')?.querySelector('.cap-test-match-detail')); return; } state.evalId = state.evalId === t.dataset.evalTest ? null : t.dataset.evalTest; ctx.redraw(); requestAnimationFrame(() => document.getElementById('tests-eval-title')?.closest('.tests-eval')?.querySelector('[data-eval-close]')?.focus()); return; }
      if (t.hasAttribute('data-eval-close')) { const id = state.evalId; state.evalId = null; ctx.redraw(); requestAnimationFrame(() => root.querySelector(`[data-eval-test="${CSS.escape(id)}"]`)?.focus()); return; }
      if (t.hasAttribute('data-find-items')) { handoff('find-items'); return; }
      if (t.hasAttribute('data-intent-create')) { handoff('create'); return; }
      if (t.dataset.intentUse) { handoff('use', t.dataset.intentUse); return; }
      if (t.dataset.adaptTest) { handoff('adapt', t.dataset.adaptTest); window.capStartForm?.(t.dataset.adaptTest); }
    }, true);
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && state.evalId) { const id = state.evalId; state.evalId = null; ctx.redraw(); requestAnimationFrame(() => root.querySelector(`[data-eval-test="${CSS.escape(id)}"]`)?.focus()); } });
  }

  window.capTestsIntent = {state, mode, intent, complete, intentHtml, recommended, evaluation, bind, tile, setContext:c => { ctx = c; }};
})();
