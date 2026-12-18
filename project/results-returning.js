/* 17 Dec 2026: Results for a returning educator (designer mock-up).
   The Summary tab is drawn here from the shared demonstration data (window.capEvidence, evidence-report.js), so its
   numbers match every other view. The other tabs (Learners, Questions, Evidence by standard, History) are the existing
   observed-results views: this script picks the assessment and the view in that report and hides its own header.
   Rules kept from evidence-report.js: score statistics use fully scored work only; awaiting-scoring and missing work is
   shown separately and never counted as zero; no ranking or proficiency language. */
(() => {
  'use strict';
  if (!/CAP-T13/.test(location.pathname)) return;
  const params = new URLSearchParams(location.search);
  if (params.has('calendarEvent') || params.get('view') === 'assessment') return;

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = (paths, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const I = {
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    up: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 17v-3"/><path d="M13 17V9"/><path d="M18 17v-6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>'
  };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const TABS = [['summary', 'Summary', null], ['learners', 'Learners', 'students'], ['questions', 'Questions', 'items'], ['standards', 'Evidence by standard', 'standards'], ['history', 'History', 'history']];
  const short = (t, n = 40) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
  const shortDate = d => { const [day, mon] = String(d).split(' '); return mon ? mon + ' ' + day : d; };

  let tab = 'summary', sel = null, showAll = false, root, main;

  function data() {
    const E = window.capEvidence;
    let cls = params.get('class') || E.MY_CLASSES[0];
    if (!E.MY_CLASSES.includes(cls)) cls = E.MY_CLASSES[0];
    const pick = (typeof V !== 'undefined' && V.pick) || params.get('form');
    const admin = (pick && E.adminsFor(E.MY_SCHOOL, cls).find(a => a.form.id === pick && E.stats(a.students, a.form).submitted)) || E.latestWithResults(cls) || E.adminsFor(E.MY_SCHOOL, cls)[0];
    const form = admin.form, rows = admin.students, st = E.stats(rows, form);
    const qs = form.qs.map((q, i) => ({i, q, ...E.questionStats(rows, form, i)}));
    return {E, cls, admin, form, rows, st, qs, year: E.yearOf ? E.yearOf(cls) : null};
  }

  /* Report bridge: the existing report listens for clicks on [data-ev] inside .ev-report. */
  function fire(action) {
    const host = document.querySelector('.ev-report'); if (!host) return;
    const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.ev = action;
    host.appendChild(b); b.click(); b.remove();
  }
  function openTab(k, then) {
    const t = TABS.find(x => x[0] === k); if (!t) return;
    tab = k; main.dataset.rxView = 'summary'; delete main.dataset.rxReport;
    if (then && then.startsWith('student:')) V.lfocus = +then.slice(8);
    if (then && then.startsWith('q:')) V.qf = +then.slice(2);
    if (then === 'score-next') { const {form} = data(); main.dataset.rxView = k; main.dataset.rxReport = '1'; fire('pick-form:' + form.id); fire('tab:' + t[2]); fire(then); }
    draw();
    root.querySelector(`[data-rx-tab="${k}"]`)?.focus({preventScroll: true});
  }

  function tile({tone, solid, icon, label, value, ctx, pct, bar, action, act}) {
    return `<a href="#" class="card ${solid ? 'card-themed-solid' : 'card-tinted ' + tone} rx-tile" data-rx-act="${act}">
      <span class="rx-tile-head"><span class="icon-chip" aria-hidden="true">${svg(I[icon])}</span><span class="text-body-base">${esc(label)}</span></span>
      <span class="rx-tile-value"><strong class="text-body-base font-semibold">${esc(value)}</strong><span class="text-body-small">${esc(ctx)}</span></span>
      <div class="progress ${bar}" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" style="--value: ${pct}%"><div class="progress-indicator"></div></div>
      <span class="btn btn-link font-semibold rx-tile-action">${esc(action)}${svg(I.arrow)}</span></a>`;
  }

  function summary(d) {
    const {form, st, qs, rows} = d;
    const avg = st.scored ? Math.round(100 * st.avg / form.max) : 0;
    const open = st.ns + st.ip;
    const pendingQ = qs.filter(q => q.pending).sort((a, b) => b.pending - a.pending)[0];
    const missed = [...qs].sort((a, b) => b.none - a.none || a.i - b.i)[0];
    const pend = st.pending;
    const tiles = [
      tile({solid: true, icon: 'chart', label: 'Class average', value: st.scored ? avg + '%' : 'Not yet', ctx: st.scored ? `of points, ${st.scored} of ${st.assigned} scored` : 'No fully scored work yet', pct: avg, bar: 'progress-inverse', action: 'Review results by question', act: 'questions'}),
      tile({tone: 'tint-green', icon: 'users', label: 'Submitted', value: `${st.submitted} of ${st.assigned}`, ctx: open ? `${open} not submitted` : 'Everyone submitted', pct: Math.round(100 * st.submitted / st.assigned), bar: 'progress-success', action: open ? `Remind ${open} learner${open === 1 ? '' : 's'}` : 'View learners', act: open ? 'remind' : 'learners'}),
      tile({tone: 'tint-orange', icon: 'clock', label: 'Awaiting scoring', value: pend ? `${pend} response${pend === 1 ? '' : 's'}` : 'All scored', ctx: pendingQ ? `Q${pendingQ.i + 1} written` : 'Nothing to score', pct: st.submitted ? Math.round(100 * st.scored / st.submitted) : 0, bar: 'progress-warning', action: pend ? 'Score now' : 'View scored work', act: pend ? 'score' : 'learners'}),
      tile({tone: 'tint-red', icon: 'target', label: 'Most missed question', value: missed && missed.none ? `Q${missed.i + 1}` : 'None', ctx: missed && missed.none ? `${missed.none} of ${missed.n} incorrect` : 'No incorrect answers yet', pct: missed && missed.n ? Math.round(100 * missed.none / missed.n) : 0, bar: 'progress-destructive', action: missed && missed.none ? `Plan a reteach for Q${missed.i + 1}` : 'Review questions', act: missed && missed.none ? 'q:' + missed.i : 'questions'})
    ].join('');

    /* Assessment activity: submissions per month for the class (participation only). */
    let chart = '';
    if (d.year) {
      const ms = d.year.months.slice(1), now = ms.findIndex(m => !m.closed), cur = sel ?? (now > 0 ? now - 1 : ms.length - 1);
      const top = Math.max(...ms.map(m => m.submitted)), max = Math.ceil(top * 1.5 / 30) * 30 || 30;
      const m = ms[cur];
      const tip = `<div class="chart-tooltip chart-tooltip-inverse rx-tip" role="status" style="--x:${Math.min(84, Math.max(30, (cur + .5) / ms.length * 100))}%">
        <strong class="text-body-base font-semibold">${MONTHS[m.m]}</strong>
        <span>${m.n} assessments</span><span>${m.submitted} of ${m.assigned} submitted</span>
        <span>${m.aw ? m.aw + ' awaiting scoring' : 'All scored'}</span><span>${m.ns + m.ip} not submitted</span>
        <button type="button" class="btn btn-link font-semibold" data-rx-act="history">Open results${svg(I.arrow)}</button></div>`;
      chart = `<section class="card rx-activity" aria-labelledby="rx-act-title"><div class="card-content">
        <div class="rx-card-head"><h2 class="text-body-base font-semibold" id="rx-act-title">Assessment activity</h2><p class="text-body-small text-muted-foreground"><span>Submissions per month</span> <span>${esc(d.cls)} ${esc(d.form.subject)}</span></p></div>
        <div class="chart rx-chart">
          <div class="rx-axis text-body-small text-muted-foreground" aria-hidden="true"><span>${max}</span><span>${max / 2}</span><span>0</span></div>
          <div class="rx-plot">
            ${tip}
            <div class="rx-bars" role="group" aria-label="Submissions per month">${ms.map((x, i) => {
              const h = 100 * x.submitted / max, pendH = x.closed ? 0 : 100 * x.aw / max;
              return `<button type="button" class="rx-bar-col" data-rx-month="${i}" aria-pressed="${i === cur}" aria-label="${MONTHS[x.m]}: ${x.submitted} of ${x.assigned} submitted${x.aw ? ', ' + x.aw + ' awaiting scoring' : ''}">
                <span class="rx-bar-label text-body-small${i === cur ? ' font-semibold' : ' text-muted-foreground'}">${i === cur ? x.submitted : !x.closed ? 'Scoring' : ''}</span>
                ${pendH ? `<span class="chart-bar chart-bar-pending rx-bar" style="--h:${pendH}"></span>` : ''}
                <span class="chart-bar${i === cur ? ' chart-bar-current' : ''} rx-bar${pendH ? ' rx-bar-under' : ''}" style="--h:${h - pendH}"></span>
                <span class="rx-bar-month text-body-small${i === cur ? '' : ' text-muted-foreground'}">${MONTHS[x.m].slice(0, 3)}</span></button>`;
            }).join('')}</div>
          </div>
        </div>
        <ul class="chart-legend"><li><span class="chart-swatch rx-swatch"></span>Scored</li><li><span class="chart-swatch chart-swatch-pending"></span>Awaiting scoring</li></ul>
      </div></section>`;
    }

    /* Learning priorities: what needs the educator's attention next. */
    const review = [...qs].filter(q => q !== missed).sort((a, b) => b.unanswered - a.unanswered || b.none - a.none)[0];
    const pri = [];
    if (pendingQ) pri.push({tone: 'tint-orange', icon: 'clock', badge: 'badge-warning', status: 'Awaiting scoring', title: `Q${pendingQ.i + 1}`, text: short(pendingQ.q.prompt), meta: [`${pendingQ.pending} written response${pendingQ.pending === 1 ? '' : 's'}`, shortDate(form.date)], act: 'score'});
    if (review) pri.push({tone: 'tint-red', icon: 'doc', badge: 'badge-destructive', status: 'Question to review', title: `Q${review.i + 1}`, text: short(review.q.prompt), meta: [review.unanswered ? `${review.unanswered} of ${review.n} left it unanswered` : `${review.none} of ${review.n} incorrect`, `${review.q.pts} point${review.q.pts === 1 ? '' : 's'}`], act: 'q:' + review.i});
    if (open) pri.push({tone: 'tint-blue', icon: 'users', badge: 'badge-info', status: 'Not submitted', title: '', text: form.title, meta: [`${open} of ${st.assigned} learners not submitted`], act: 'learners'});
    const priorities = `<section class="card rx-priorities" aria-labelledby="rx-pri-title"><div class="card-content">
      <h2 class="text-body-base font-semibold" id="rx-pri-title">Learning priorities</h2>
      <ul class="item-group rx-pri-list">${pri.map(p => `<li><a href="#" class="item item-soft rx-pri" data-rx-act="${p.act}"><span class="icon-chip ${p.tone}" aria-hidden="true">${svg(I[p.icon])}</span><span class="item-content"><span class="status-label ${p.tone}">${p.status}</span><span class="item-title text-body-base font-semibold rx-pri-title">${p.title ? `<span>${esc(p.title)}</span> ` : ''}<span>${esc(p.text)}</span></span><span class="item-description text-body-small text-muted-foreground rx-meta">${p.meta.map(x => `<span>${esc(x)}</span>`).join(' ')}</span></span><span class="rx-pri-go" aria-hidden="true">${svg(I.up)}</span></a></li>`).join('')}</ul>
    </div></section>`;

    /* Learners: points only for fully scored work; awaiting scoring shows points so far. */
    const qn = list => list.length ? list.map(i => 'Q' + (i + 1)).join(', ') : '–';
    const statusBadge = s => s.status === 'sc' ? '<span class="badge badge-success">Scored</span>' : s.status === 'aw' ? '<span class="badge badge-warning">Awaiting scoring</span>' : s.status === 'ip' ? '<span class="badge badge-secondary">In progress</span>' : '<span class="badge badge-outline">Not submitted</span>';
    const initials = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);
    const list = showAll ? rows : rows.slice(0, 6);
    const learners = `<section class="rx-learners" aria-labelledby="rx-lrn-title">
      <div class="rx-card-head"><h2 class="text-body-base font-semibold" id="rx-lrn-title">Learners <span class="badge badge-secondary">${rows.length}</span></h2>
        <span class="rx-head-actions"><button type="button" class="btn btn-ghost" data-rx-act="learners">Create group${svg(I.plus)}</button>
        <button type="button" class="btn btn-ghost" data-rx-act="all" aria-expanded="${showAll}">${showAll ? 'Show fewer' : 'Show all ' + rows.length}${svg(I.arrow)}</button></span></div>
      <div class="table-wrap"><table class="table rx-table"><thead><tr><th scope="col">Learner</th><th scope="col">Points</th><th scope="col">Incorrect</th><th scope="col">Unanswered</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Open</span></th></tr></thead>
      <tbody>${list.map(s => {
        const done = s.status === 'sc' || s.status === 'aw';
        const wrong = done ? s.resp.map((r, i) => r.state === 'scored' && r.score === 0 ? i : -1).filter(i => i >= 0) : [];
        const blank = done ? s.resp.map((r, i) => r.state === 'unanswered' ? i : -1).filter(i => i >= 0) : [];
        const pts = done ? d.E.total(s) + ' / ' + form.max : '–';
        return `<tr class="row-link" data-rx-student="${s.idx}"><th scope="row"><span class="rx-learner"><span class="avatar avatar-lg rx-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${s.idx % 5};--portrait-row:${Math.floor(s.idx / 5) % 2}"></span><span class="text-body-base">${esc(s.name)}</span></span></th>
          <td class="font-semibold">${pts}${s.status === 'aw' ? ' <span class="text-body-small text-muted-foreground">so far</span>' : ''}</td><td>${done ? qn(wrong) : '–'}</td><td>${done ? qn(blank) : '–'}</td><td>${statusBadge(s)}</td>
          <td><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-student="${s.idx}" aria-label="Open ${esc(s.name)}">${svg(I.arrow)}</button></td></tr>`;
      }).join('')}</tbody></table></div></section>`;

    return `<div class="rx-tiles">${tiles}</div><div class="rx-mid">${chart}${priorities}</div>${learners}`;
  }

  /* 17 Dec 2026 (designer mock-ups): Learners, Questions, Evidence by standard and History are drawn here as well,
     from the same data. Scoring still opens the existing report, which handles the scoring flow. */
  const V = {lf: 'all', lsel: new Set(), lfocus: null, lq: null, lall: false, lterm: '', qs: 'order', qf: null, qterm: '', qall: false, sf: null, ht: 'all', hterm: ''};
  const hm = m => m == null ? '' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const face = (s, size = 'avatar-lg') => `<span class="avatar ${size} rx-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${s.idx % 5};--portrait-row:${Math.floor(s.idx / 5) % 2}"></span>`;
  const pill = (attr, on, label, n) => `<button type="button" class="btn btn-pill ${on ? '' : 'btn-outline'}" ${attr} aria-pressed="${on}">${esc(label)}${n == null ? '' : ` <span class="rx-count">${n}</span>`}</button>`;
  const searchBox = (id, ph, val) => `<div class="search rx-search" role="search"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input class="input search-input" type="search" id="${id}" data-rx-search="${id}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" value="${esc(val)}"></div>`;
  const meta = parts => `<span class="ovx-meta">${parts.filter(Boolean).map(p => `<span>${esc(p)}</span>`).join('')}</span>`;
  const cellState = (r, q) => !r || r.state === 'unattempted' || r.state === 'unanswered' ? 'blank' : r.state === 'pending' ? 'pending' : r.score === q.pts ? 'correct' : r.score > 0 ? 'partial' : 'wrong';
  const KIND = {mc: 'MC', written: 'Written', plot: 'Plot', drag: 'Drag', order: 'Order', tf: 'T/F'};
  const legend = () => `<ul class="chart-legend rx-legend text-body-small"><li><span class="chart-swatch" style="--swatch: var(--success)"></span>Correct</li><li><span class="chart-swatch" style="--swatch: var(--accent-200)"></span>Partial</li><li><span class="chart-swatch" style="--swatch: var(--destructive)"></span>Incorrect</li><li><span class="chart-swatch" style="--swatch: var(--secondary)"></span>Unanswered</li><li><span class="chart-swatch chart-swatch-pending"></span>Awaiting scoring</li></ul>`;
  const seg = (n, cls) => n ? `<span class="rx-seg ${cls}" style="flex-grow:${n}"></span>` : '';

  function learnersTab(d) {
    const {E, form, rows, st, cls} = d;
    const done = s => s.status === 'sc' || s.status === 'aw';
    const groups = {all: rows, sc: rows.filter(s => s.status === 'sc'), aw: rows.filter(s => s.status === 'aw'), ns: rows.filter(s => !done(s))};
    const term = V.lterm.trim().toLowerCase();
    const list = groups[V.lf].filter(s => !term || s.name.toLowerCase().includes(term));
    const shown = V.lall ? list : list.slice(0, 8);
    const focus = rows.find(s => s.idx === V.lfocus) || rows.find(s => s.status === 'aw') || rows[0];
    const qn = ids => ids.length ? ids.map(i => 'Q' + (i + 1)).join(', ') : '–';
    const badge = s => s.status === 'sc' ? '<span class="badge badge-success">Scored</span>' : s.status === 'aw' ? '<span class="badge badge-warning">Awaiting scoring</span>' : '<span class="badge badge-outline">Not submitted</span>';
    const sub = s => s.submittedAt != null ? `Submitted ${shortDate(form.date)}` : s.status === 'ip' ? 'In progress' : 'Not started';
    const sel = rows.filter(s => V.lsel.has(s.idx));
    const tableRows = shown.map(s => {
      const wrong = done(s) ? s.resp.map((r, i) => cellState(r, form.qs[i]) === 'wrong' ? i : -1).filter(i => i >= 0) : [];
      const blank = done(s) ? s.resp.map((r, i) => r.state === 'unanswered' ? i : -1).filter(i => i >= 0) : [];
      const pts = done(s) ? E.total(s) : null, pct = pts == null ? 0 : Math.round(100 * pts / form.max);
      return `<tr class="row-link${s.idx === focus.idx ? ' is-current' : ''}" data-rx-focus="${s.idx}">
        <td class="rx-check"><input type="checkbox" class="checkbox" data-rx-pick="${s.idx}" aria-label="Select ${esc(s.name)}"${V.lsel.has(s.idx) ? ' checked' : ''}></td>
        <th scope="row"><span class="rx-learner">${face(s)}<span class="rx-learner-copy"><span class="text-body-base font-semibold">${esc(s.name)}</span><span class="text-body-small text-muted-foreground">${sub(s)}</span></span></span></th>
        <td>${pts == null ? '–' : `<span class="rx-points"><strong class="font-semibold">${pts} / ${form.max}</strong><div class="progress progress-accent" style="--value: ${pct}%"><div class="progress-indicator"></div></div></span>`}</td>
        <td>${done(s) ? qn(wrong) : '–'}</td><td>${done(s) ? qn(blank) : '–'}</td><td>${badge(s)}</td></tr>`;
    }).join('');
    const fdone = done(focus), fwrong = fdone ? focus.resp.filter((r, i) => cellState(r, form.qs[i]) === 'wrong').length : 0, fblank = fdone ? focus.resp.filter(r => r.state === 'unanswered').length : 0;
    const fq = V.lq ?? Math.max(0, focus.resp.findIndex((r, i) => cellState(r, form.qs[i]) === 'wrong'));
    const fr = focus.resp[fq], fqq = form.qs[fq], fstate = cellState(fr, fqq);
    const stateLabel = {correct: 'Correct', partial: 'Partial', wrong: 'Incorrect', blank: fdone ? 'Unanswered' : 'Not submitted', pending: 'Awaiting scoring'}[fstate];
    const said = !fdone ? `${focus.name.split(' ')[0]} has not submitted yet.` : fr.state === 'pending' || fqq.kind === 'written' ? (fr.text ? `“${fr.text}”` : 'No written response.') : fr.opt != null ? `${focus.name.split(' ')[0]} chose ${fqq.options[fr.opt].t}.` : 'No answer given.';
    const pendQ = focus.resp.findIndex(r => r.state === 'pending');
    const panel = `<aside class="card rx-side" aria-label="${esc(focus.name)}">
      <header class="rx-band rx-band-soft">${face(focus, 'avatar-xl')}<span class="rx-band-copy"><span class="text-heading font-semibold">${esc(focus.name)}</span><span class="text-body-small text-muted-foreground">${meta([cls, fdone ? `Submitted ${shortDate(form.date)}, ${hm(focus.submittedAt)}` : sub(focus)])}</span></span>${badge(focus)}</header>
      <div class="card-content rx-side-body">
        <dl class="rx-statbox"><div><dd><strong class="text-heading font-semibold">${fdone ? E.total(focus) : '–'}</strong> <span class="text-body-small text-muted-foreground">of ${form.max}</span></dd><dt class="text-body-small text-muted-foreground">${focus.status === 'aw' ? 'points so far' : 'points earned'}</dt></div><div><dd><strong class="text-heading font-semibold">${fwrong}</strong></dd><dt class="text-body-small text-muted-foreground">incorrect</dt></div><div><dd><strong class="text-heading font-semibold">${fblank}</strong></dd><dt class="text-body-small text-muted-foreground">unanswered</dt></div></dl>
        <h3 class="text-body-base font-semibold">Responses by question</h3>
        <div class="rx-qgrid" role="group" aria-label="Responses by question">${focus.resp.map((r, i) => { const s = cellState(r, form.qs[i]); return `<button type="button" class="rx-qcell is-${s}" data-rx-lq="${i}" aria-pressed="${i === fq}" aria-label="Q${i + 1}: ${s}"><span class="text-body-small">Q${i + 1}</span><span class="rx-dot" aria-hidden="true"></span></button>`; }).join('')}</div>
        <ul class="chart-legend rx-legend text-body-small"><li><span class="chart-swatch" style="--swatch: var(--success)"></span>Correct</li><li><span class="chart-swatch" style="--swatch: var(--accent-300)"></span>Partial</li><li><span class="chart-swatch" style="--swatch: var(--destructive)"></span>Incorrect</li><li><span class="chart-swatch" style="--swatch: var(--muted-foreground)"></span>Unanswered</li><li><span class="chart-swatch" style="--swatch: var(--warning)"></span>Awaiting scoring</li></ul>
        <div class="card rx-detail"><div class="card-content"><p class="rx-detail-head text-body-small"><span class="font-semibold">${meta([`Q${fq + 1}`, stateLabel, fdone && fr.score != null ? `${fr.score} of ${fqq.pts} ${fqq.pts === 1 ? 'point' : 'points'}` : ''])}</span><span class="text-muted-foreground">${esc(fqq.std)}</span></p>
          <p class="text-body-base font-semibold">${esc(fqq.prompt)}</p><p class="text-body-small text-muted-foreground">${esc(said)}</p></div></div>
        <div class="rx-side-actions">${pendQ >= 0 ? `<button type="button" class="btn btn-lg" data-rx-act="score">Score Q${pendQ + 1}${svg(I.arrow)}</button>` : `<button type="button" class="btn btn-lg" data-rx-act="q:${fq}">Open Q${fq + 1}${svg(I.arrow)}</button>`}<button type="button" class="btn btn-outline btn-lg" data-rx-act="questions">View all responses</button></div>
      </div></aside>`;
    return `<div class="rx-split">
      <section class="card rx-main-card" aria-label="Learners"><div class="card-content">
        <div class="rx-toolbar"><div class="rx-pills" role="group" aria-label="Filter learners">${pill('data-rx-lf="all"', V.lf === 'all', 'All', rows.length)}${pill('data-rx-lf="sc"', V.lf === 'sc', 'Scored', groups.sc.length)}${pill('data-rx-lf="aw"', V.lf === 'aw', 'Awaiting scoring', groups.aw.length)}${pill('data-rx-lf="ns"', V.lf === 'ns', 'Not submitted', groups.ns.length)}</div>${searchBox('rx-lterm', 'Search learners', V.lterm)}</div>
        ${sel.length ? `<div class="rx-selbar" role="status"><p class="text-body-base"><strong class="font-semibold">${sel.length} ${sel.length === 1 ? 'learner' : 'learners'} selected</strong> <span class="rx-selnames">${esc(sel.map(s => s.name).join(', '))}</span></p><button type="button" class="btn btn-ghost" data-rx-act="clear">Clear</button><button type="button" class="btn btn-inverse" data-rx-act="group">${svg(I.plus)}Create group</button></div>` : ''}
        <div class="table-wrap"><table class="table rx-table"><thead><tr><th scope="col"><span class="sr-only">Select</span></th><th scope="col">Learner</th><th scope="col">Points earned</th><th scope="col">Incorrect</th><th scope="col">Unanswered</th><th scope="col">Status</th></tr></thead><tbody>${tableRows || '<tr><td colspan="6" class="text-muted-foreground">No learners match.</td></tr>'}</tbody></table></div>
        ${list.length > 8 ? `<button type="button" class="btn btn-link rx-more" data-rx-act="lall">${V.lall ? 'Show fewer' : `Show ${list.length - 8} more`}${svg(I.arrow)}</button>` : ''}
      </div></section>${panel}</div>`;
  }

  function questionsTab(d) {
    const {E, admin, form, st, qs} = d;
    const term = V.qterm.trim().toLowerCase();
    let list = qs.filter(x => !term || x.q.prompt.toLowerCase().includes(term));
    if (V.qs === 'incorrect') list = [...list].sort((a, b) => b.none - a.none || a.i - b.i);
    if (V.qs === 'unanswered') list = [...list].sort((a, b) => b.unanswered - a.unanswered || a.i - b.i);
    const focus = qs[V.qf ?? [...qs].sort((a, b) => b.none - a.none)[0].i];
    const shown = V.qall ? list : list.slice(0, 8);
    const rowsHtml = shown.map(x => {
      const pts = x.n ? Math.round(100 * x.earned / (x.n * x.q.pts)) : 0;
      const cap = [`${x.full} correct`, x.partial && `${x.partial} partial`, x.none && `${x.none} incorrect`, x.unanswered && `${x.unanswered} unanswered`, x.pending && `${x.pending} awaiting`].filter(Boolean);
      return `<tr class="row-link${x.i === focus.i ? ' is-current' : ''}" data-rx-qf="${x.i}">
        <td><span class="rx-qchip${x.i === focus.i ? ' is-on' : ''}">Q${x.i + 1}</span></td>
        <th scope="row"><span class="rx-learner-copy"><span class="text-body-base font-semibold">${esc(short(x.q.prompt, 40))}</span><span class="text-body-small text-muted-foreground">${meta([x.q.std, `${x.q.pts} ${x.q.pts === 1 ? 'point' : 'points'}`])}</span></span></th>
        <td><span class="badge badge-secondary">${KIND[x.q.kind] || x.q.kind}</span></td>
        <td><span class="rx-stack" aria-hidden="true">${seg(x.full, 'is-correct')}${seg(x.partial, 'is-partial')}${seg(x.none, 'is-wrong')}${seg(x.unanswered, 'is-blank')}${seg(x.pending, 'is-pending')}</span><span class="text-body-small text-muted-foreground">${meta(cap)}</span></td>
        <td class="rx-pct"><strong class="text-body-base font-semibold">${pts}%</strong>${svg(I.arrow)}</td></tr>`;
    }).join('');
    const q = focus.q, ins = E.insights(admin).filter(i => i.kind === 'pattern' && i.qi === focus.i).sort((a, b) => b.students.length - a.students.length)[0];
    const opts = q.kind === 'mc' ? q.options.map((o, oi) => ({t: o.t, n: focus.options[oi].length, ok: oi === q.key, oi})) : focus.options.map((l, v) => ({t: `${v} of ${q.pts} ${q.pts === 1 ? 'point' : 'points'}`, n: l.length, ok: v === q.pts, oi: v}));
    const topWrong = opts.filter(o => !o.ok).sort((a, b) => b.n - a.n)[0];
    const total = Math.max(1, ...opts.map(o => o.n), focus.n);
    const visual = q.line ? `<div class="rx-line" aria-hidden="true">${Array.from({length: q.line + 1}, (_, k) => `<span class="rx-tick" style="--at:${100 * k / q.line}%">${k === 0 ? '<span class="text-body-small">0</span>' : k === q.line ? '<span class="text-body-small">1</span>' : ''}</span>`).join('')}<span class="rx-mark" style="--at:${100 * (q.mark ?? .5)}%"></span></div>` : `<p class="text-body-small text-muted-foreground">Correct answer</p><p class="text-body-base font-semibold">${esc(q.kind === 'mc' ? q.options[q.key].t : 'Scored with a rubric')}</p>`;
    const panel = `<aside class="card rx-side" aria-label="Q${focus.i + 1}">
      <header class="rx-band rx-band-dark"><div class="rx-band-copy rx-band-wide"><p class="rx-detail-head text-body-small"><span class="rx-kicker">${meta([`Q${focus.i + 1}`, KIND[q.kind] || q.kind, `${q.pts} ${q.pts === 1 ? 'point' : 'points'}`])}</span><span>${esc(q.std)}</span></p><h2 class="text-body-base font-semibold">${esc(q.prompt)}</h2><div class="rx-visual">${visual}</div></div></header>
      <div class="card-content rx-side-body">
        <div class="rx-side-head"><h3 class="text-body-base font-semibold">${q.kind === 'mc' ? 'How learners answered' : 'Points earned'}</h3><span class="text-body-small text-muted-foreground">${focus.n} responses</span></div>
        <ul class="rx-opts" role="list">${opts.map((o, k) => `<li class="rx-opt"><span class="rx-opt-row"><span class="rx-letter${o.ok ? ' is-ok' : ''}">${q.kind === 'mc' ? 'ABCDEFG'[k] : o.oi}</span><span class="text-body-base">${esc(o.t)}</span><strong class="text-body-base font-semibold">${o.n}</strong></span><span class="rx-optbar"><span class="${o.ok ? 'is-correct' : o === topWrong && o.n ? 'is-top' : 'is-other'}" style="inline-size:${Math.round(100 * o.n / total)}%"></span></span></li>`).join('')}</ul>
        ${ins ? `<div class="rx-insight"><span class="icon-chip ovx-chip" aria-hidden="true">${svg('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>')}</span><div><p class="text-body-base font-semibold">${ins.students.length} learners chose ${esc(q.options[ins.oi].t)} instead of ${esc(q.options[q.key].t)}.</p><p class="text-body-small text-muted-foreground">${esc((ins.interpretation || '').split('. ')[0].replace(/\.?$/, '.'))} Consider a short follow-up with these learners.</p><button type="button" class="btn btn-link" data-rx-act="lf:${focus.i}">Show me where${svg(I.arrow)}</button></div></div>` : ''}
        <div class="rx-side-actions"><a class="btn btn-lg" href="CAP-T04-Setup.dc.html">Plan a reteach for Q${focus.i + 1}${svg(I.arrow)}</a><button type="button" class="btn btn-outline btn-lg" data-rx-act="group">${ins ? `Group these ${ins.students.length} learners` : 'Create group'}</button></div>
      </div></aside>`;
    return `<div class="rx-split">
      <section class="card rx-main-card" aria-label="Questions"><div class="card-content">
        <div class="rx-toolbar"><div class="rx-pills" role="group" aria-label="Sort questions">${pill('data-rx-qs="order"', V.qs === 'order', 'Question order')}${pill('data-rx-qs="incorrect"', V.qs === 'incorrect', 'Most incorrect')}${pill('data-rx-qs="unanswered"', V.qs === 'unanswered', 'Most unanswered')}</div>${searchBox('rx-qterm', 'Search questions', V.qterm)}</div>
        <div class="table-wrap"><table class="table rx-table"><thead><tr><th scope="col">#</th><th scope="col">Question</th><th scope="col">Type</th><th scope="col">Responses (${st.submitted} submitted)</th><th scope="col">Points</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
        <div class="rx-foot">${list.length > 8 ? `<button type="button" class="btn btn-link rx-more" data-rx-act="qall">${V.qall ? 'Show fewer' : `Show Q9 – Q${list.length}`}${svg(I.arrow)}</button>` : '<span></span>'}${legend()}</div>
      </div></section>${panel}</div>`;
  }

  function standardsTab(d) {
    const {E, admin, form, rows, st, qs} = d;
    const list = E.standardStats(rows, form), focus = list.find(x => x.code === V.sf) || list[0];
    const ic = {doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13H8"/><path d="M16 17H8"/>', bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>'};
    const worstOf = s => s.ids.map(i => qs[i]).sort((a, b) => (a.n ? a.full / a.n : 1) - (b.n ? b.full / b.n : 1))[0];
    const cards = list.map(s => {
      const pct = s.possible ? Math.round(100 * s.earned / s.possible) : 0, on = s === focus, w = worstOf(s);
      return `<article class="card rx-std${on ? ' is-on' : ''}"><button type="button" class="rx-std-hit" data-rx-sf="${esc(s.code)}" aria-pressed="${on}" aria-label="${esc(s.code)}: ${esc(s.label)}"></button>
        <div class="rx-std-top ${on ? 'ovx-tone-4' : 'ovx-tone-1'}"><div class="rx-side-head"><span class="rx-code text-body-small font-semibold">${esc(s.code)}</span><span class="rx-std-go" aria-hidden="true">${svg(I.up)}</span></div><h2 class="text-body-base font-semibold">${esc(s.label)}</h2></div>
        <div class="rx-std-body"><div class="rx-side-head"><span class="rx-learner-copy"><span><strong class="text-heading font-semibold">${s.earned}</strong> <span class="text-body-base text-muted-foreground">of ${s.possible}</span></span><span class="text-body-small text-muted-foreground">points earned</span></span><span class="rx-pctchip text-body-base font-semibold">${pct}%</span></div>
          <p class="text-body-small text-muted-foreground">Correct responses by question</p>
          <div class="rx-cols" role="img" aria-label="${esc(s.ids.map(i => `Q${i + 1}: ${qs[i].full} of ${qs[i].n} correct`).join(', '))}">${s.ids.map(i => `<span class="rx-col"><span class="rx-col-track"><span class="rx-col-fill${qs[i] === w && s.ids.length > 1 ? ' is-low' : ''}" style="--h:${qs[i].n ? Math.max(6, Math.round(100 * qs[i].full / qs[i].n)) : 0}"></span></span><span class="text-body-small${qs[i] === w && s.ids.length > 1 ? ' font-semibold' : ' text-muted-foreground'}">Q${i + 1}</span></span>`).join('')}</div>
          <p class="rx-std-meta text-body-small text-muted-foreground"><span>${svg(ic.doc)}<strong class="font-semibold">${s.questions}</strong> ${s.questions === 1 ? 'question' : 'questions'}</span><span>${svg(I.users)}<strong class="font-semibold">${s.students}</strong> scored</span><span>${svg(I.clock)}<strong class="font-semibold">${s.unanswered + s.pending}</strong> open</span></p>
          ${s.questions === 1 ? `<p class="rx-based text-body-small"><span>Based on 1 question</span><a class="btn btn-link" href="CAP-T12-QuestionLibrary.dc.html">Add questions${svg(I.arrow)}</a></p>` : ''}</div></article>`;
    }).join('');
    const fq = focus.ids.map(i => qs[i]), worst = worstOf(focus);
    const others = fq.filter(x => x !== worst && x.n && x.full / x.n >= .6).map(x => 'Q' + (x.i + 1));
    const ins = E.insights(admin).filter(i => i.kind === 'pattern' && i.qi === worst.i).sort((a, b) => b.students.length - a.students.length)[0];
    const q = worst.q, num = t => { const m = String(t).match(/^(\d+)\/(\d+)$/); return m ? +m[1] / +m[2] : /^\d+$/.test(t) ? +t : null; };
    let line = '';
    if (q.kind === 'mc') {
      const ok = {t: q.options[q.key].t, n: worst.options[q.key].length, v: num(q.options[q.key].t), cls: 'is-ok'};
      const bad = ins ? {t: q.options[ins.oi].t, n: ins.students.length, v: num(q.options[ins.oi].t), cls: 'is-bad'} : null;
      const pts = [ok, bad].filter(p => p && p.v != null);
      if (pts.length) {
        const max = Math.max(1, Math.ceil(Math.max(...pts.map(p => p.v)))), steps = max * 4;
        line = `<div class="rx-visual rx-obs-line" aria-hidden="true"><div class="rx-line">${Array.from({length: steps + 1}, (_, k) => `<span class="rx-tick${k % 4 ? '' : ' is-major'}" style="--at:${100 * k / steps}%">${k % 4 ? '' : `<span class="text-body-small">${k / 4}</span>`}</span>`).join('')}${pts.map(p => `<span class="rx-mark ${p.cls}" style="--at:${100 * p.v / max}%"><span class="rx-mark-label text-body-small font-semibold">${esc(p.t)}<span class="rx-sep"></span>${p.n}</span></span>`).join('')}</div></div>`;
      }
    }
    const mixed = fq.map(x => {
      const wrong = x.n - x.full;
      return `<li class="rx-std-q${x === worst ? ' is-on' : ''}"><span class="rx-qchip${x === worst ? ' is-on' : ''}">Q${x.i + 1}</span>
        <span class="rx-learner-copy"><span class="text-body-base font-semibold">${esc(short(x.q.prompt, 48))}</span><span class="text-body-small text-muted-foreground">${meta([KIND[x.q.kind] || x.q.kind, `${x.q.pts} ${x.q.pts === 1 ? 'point' : 'points'}`])}</span></span>
        <span class="rx-learner-copy"><span class="rx-stack" aria-hidden="true">${seg(x.full, 'is-correct')}${seg(wrong, 'is-wrong')}</span><span class="text-body-small text-muted-foreground">${meta([`${x.full} correct`, `${wrong} incorrect`])}</span></span>
        <span class="text-body-base"><strong class="font-semibold">${x.full}</strong> <span class="text-muted-foreground">of ${x.n}</span></span></li>`;
    }).join('');
    const detail = `<section class="card rx-std-detail" aria-labelledby="rx-std-title">
      <header class="rx-band ovx-tone-4"><div class="rx-band-copy"><p class="rx-kicker text-body-small font-semibold">${meta([focus.code, `${focus.questions} ${focus.questions === 1 ? 'question' : 'questions'}`, `${worst.n} responses each`])}</p><h2 class="text-heading font-semibold" id="rx-std-title">${esc(focus.label)}</h2></div>
        <span class="rx-head-actions"><button type="button" class="btn rx-btn-glass" data-rx-act="q:${worst.i}">Open in Questions${svg(I.arrow)}</button><button type="button" class="btn btn-inverse" data-rx-act="group">${svg(I.plus)}Create group from responses</button></span></header>
      <div class="card-content rx-std-split"><ul class="rx-std-qs" role="list">${mixed}</ul>
        <aside class="rx-obs" aria-label="Observation"><div class="rx-insight-title"><span class="icon-chip ovx-chip" aria-hidden="true">${svg(ic.bulb)}</span><p class="rx-kicker text-body-small font-semibold">Observation</p></div>
          <p class="text-body-base font-semibold">Most points in this standard were lost on Q${worst.i + 1}</p>${line}
          <p class="text-body-base">${ins ? `${ins.students.length} of ${worst.n} learners chose ${esc(q.options[ins.oi].t)} instead of ${esc(q.options[q.key].t)}` : `${worst.n - worst.full} of ${worst.n} learners did not get Q${worst.i + 1} fully correct`}${others.length ? `, while ${others.join(' and ')} ${others.length === 1 ? 'was' : 'were'} mostly correct` : ''}. ${ins ? esc((ins.interpretation || '').split('. ')[0].replace(/\.?$/, '.')) : ''}</p>
          <span class="rx-head-actions"><button type="button" class="btn btn-link" data-rx-act="q:${worst.i}">Show me where${svg(I.arrow)}</button><button type="button" class="btn btn-link rx-link-plain" data-rx-act="activities">Suggested activities${svg(I.arrow)}</button></span></aside></div>
    </section>`;
    return `<div class="card rx-note-strip"><div class="card-content"><p class="text-body-base"><span class="icon-chip ovx-chip rx-note-chip" aria-hidden="true">${svg('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>')}</span><span><strong class="font-semibold">This assessment only.</strong> Points earned on questions tagged to each standard, from ${st.scored} of ${st.assigned} fully scored learners. Evidence, not a proficiency level.</span></p></div></div>
      <div class="rx-stds">${cards}</div>${detail}`;
  }

  function historyTab(d) {
    const {E, cls, admin: latest} = d;
    const all = E.adminsFor(E.MY_SCHOOL, cls).filter(a => !a.form.scheduled).map(a => ({a, s: E.stats(a.students, a.form)})).filter(x => x.s.submitted);
    const types = [...new Set(all.map(x => x.a.form.type))];
    const term = V.hterm.trim().toLowerCase();
    const list = all.filter(x => (V.ht === 'all' || x.a.form.type === V.ht) && (!term || x.a.form.title.toLowerCase().includes(term))).sort((x, y) => y.a.form.iso.localeCompare(x.a.form.iso));
    const TERMS = [[9, 11, 'Term 4', 'Oct – Dec'], [6, 8, 'Term 3', 'Jul – Sep'], [3, 5, 'Term 2', 'Apr – Jun'], [0, 2, 'Term 1', 'Jan – Mar']];
    const row = ({a, s}) => {
      const dt = new Date(a.form.iso + 'T12:00:00'), pct = s.scored ? Math.round(100 * s.avg / a.form.max) : 0, peak = Math.max(1, ...s.dist), on = a.id === latest.id;
      return `<li><a class="card rx-hrow${on ? ' is-on' : ''}" href="#" data-rx-pickform="${esc(a.form.id)}">
        <span class="rx-hdate${on ? ' is-on' : ''}"><span class="text-body-small font-semibold">${dt.toLocaleDateString('en-US', {month: 'short'}).toUpperCase()}</span><strong class="text-heading font-semibold">${dt.getDate()}</strong></span>
        <span class="rx-learner-copy"><span class="text-body-base font-semibold">${esc(a.form.title)}</span><span class="text-body-small text-muted-foreground">${meta([a.form.type, a.version, `${a.form.qs.length} questions`, a.rules === 'Scoring rules A' ? 'Default scoring rules' : a.rules])}</span></span>
        <span class="rx-learner-copy"><span class="text-body-base font-semibold">${s.submitted} of ${s.assigned} submitted</span><span class="text-body-small text-muted-foreground">${s.aw ? `${s.scored} of ${s.submitted} scored` : 'All scored'}</span></span>
        <span>${s.aw ? '<span class="badge badge-warning">Scoring in progress</span>' : '<span class="badge badge-secondary">Fully scored</span>'}</span>
        <span class="rx-spark" aria-hidden="true">${s.dist.map(n => `<span class="${on ? 'is-on' : ''}" style="--h:${Math.max(6, Math.round(100 * n / peak))}"></span>`).join('')}</span>
        <span class="rx-learner-copy"><strong class="text-body-base font-semibold">${pct}%</strong><span class="text-body-small text-muted-foreground">of points</span></span>
        <span class="btn btn-outline btn-icon btn-sm btn-pill" aria-hidden="true">${svg(I.up)}</span></a></li>`;
    };
    const groups = TERMS.map(([a, b, t, r]) => ({t, r, items: list.filter(x => { const m = +x.a.form.iso.slice(5, 7) - 1; return m >= a && m <= b; })})).filter(g => g.items.length);
    return `<section class="card rx-main-card" aria-label="History"><div class="card-content">
      <div class="rx-toolbar"><div class="rx-pills" role="group" aria-label="Filter by type">${pill('data-rx-ht="all"', V.ht === 'all', 'All types')}${types.map(t => pill(`data-rx-ht="${esc(t)}"`, V.ht === t, t)).join('')}</div>${searchBox('rx-hterm', 'Search assessments', V.hterm)}</div>
      <div class="rx-info"><span class="icon-chip ovx-chip" aria-hidden="true">${svg(I.clock)}</span><p class="text-body-base">Each assessment is shown on its own, with the version and scoring rules used when it was delivered. Results from different assessments are not combined or compared.</p></div>
      ${groups.map(g => `<h2 class="rx-term text-body-small font-semibold">${meta([g.t, g.r])}</h2><ul class="rx-hlist" role="list">${g.items.map(row).join('')}</ul>`).join('') || '<p class="text-body-base text-muted-foreground">No assessments match.</p>'}
    </div></section>`;
  }

  function draw() {
    const d = data(), {E, cls, form, st} = d;
    const classOpts = E.MY_CLASSES.map(c => `<option value="${esc(c)}"${c === cls ? ' selected' : ''}>${esc(c)}, ${esc(form.subject)}</option>`).join('');
    const n = E.adminsFor(E.MY_SCHOOL, cls).filter(a => E.stats(a.students, a.form).submitted).length;
    const ctx = tab === 'history' ? meta([cls, form.subject, 'This school year', `${n} assessments`]) : tab === 'summary' ? '' : meta([form.title, d.admin.version, shortDate(form.date), `${form.qs.length} questions`]);
    const body = {summary, learners: learnersTab, questions: questionsTab, standards: standardsTab, history: historyTab}[tab];
    root.innerHTML = `<div class="rx-head"><h1 class="text-heading font-semibold">Results</h1>
      <div class="rx-controls">${st.pending ? `<button type="button" class="btn btn-lg btn-tinted tint-orange" data-rx-act="score">${st.pending} need scoring${svg(I.arrow)}</button>` : ''}</div></div>
      <div class="rx-subhead"><div class="tabs-list tabs-list-segmented" role="tablist" aria-label="Results views">${TABS.map(([k, t]) => `<button type="button" class="tab" role="tab" data-rx-tab="${k}" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}">${t}</button>`).join('')}</div>
        <p class="text-body-small text-muted-foreground rx-context">${ctx}</p><div class="rx-controls rx-filters"><label class="sr-only" for="rx-class">Class</label><select class="select" id="rx-class" data-native>${classOpts}</select>
        <label class="sr-only" for="rx-range">Period</label><select class="select" id="rx-range" data-native><option>This school year</option><option>This term</option></select></div></div>
      ${main.dataset.rxReport ? '' : `<div class="rx-body rx-view-${tab}" role="tabpanel" aria-label="${esc(TABS.find(x => x[0] === tab)[1])}">${body(d)}</div>`}`;
  }

  function onClick(e) {
    const t = e.target.closest('[data-rx-tab]'); if (t) { openTab(t.dataset.rxTab); return; }
    const pk = e.target.closest('[data-rx-pick]'); if (pk) { const i = +pk.dataset.rxPick; V.lsel.has(i) ? V.lsel.delete(i) : V.lsel.add(i); redraw(); return; }
    const set = (attr, key, num) => { const el = e.target.closest('[' + attr + ']'); if (!el) return false; const v = el.getAttribute(attr); V[key] = num ? +v : v; if (key === 'lfocus') V.lq = null; redraw(); return true; };
    if (set('data-rx-lf', 'lf') || set('data-rx-lq', 'lq', 1) || set('data-rx-focus', 'lfocus', 1) || set('data-rx-qs', 'qs') || set('data-rx-qf', 'qf', 1) || set('data-rx-sf', 'sf') || set('data-rx-ht', 'ht')) return;
    const pf = e.target.closest('[data-rx-pickform]'); if (pf) { e.preventDefault(); V.pick = pf.dataset.rxPickform; V.qf = V.lfocus = V.sf = null; openTab('summary'); return; }
    const mo = e.target.closest('[data-rx-month]'); if (mo) { sel = +mo.dataset.rxMonth; draw(); root.querySelector(`[data-rx-month="${sel}"]`)?.focus(); return; }
    const stu = e.target.closest('[data-rx-student]'); if (stu) { openTab('learners', 'student:' + stu.dataset.rxStudent); return; }
    const a = e.target.closest('[data-rx-act]'); if (!a) return;
    e.preventDefault();
    const k = a.dataset.rxAct;
    if (k === 'all') { showAll = !showAll; draw(); root.querySelector('[data-rx-act="all"]')?.focus(); return; }
    if (k === 'lall' || k === 'qall') { V[k] = !V[k]; redraw(); return; }
    if (k === 'clear') { V.lsel.clear(); redraw(); return; }
    if (k === 'group') { const n = V.lsel.size; toast(n ? `Group created with ${n} learner${n === 1 ? '' : 's'}.` : 'Group created.'); V.lsel.clear(); redraw(); return; }
    if (k === 'activities') { toast('Suggested activities are listed in the Summary insight.'); return; }
    if (k.startsWith('lf:')) { V.lf = 'all'; openTab('learners'); return; }
    if (k === 'remind') { const {st} = data(); toast(`Reminder sent to ${st.ns + st.ip} learner${st.ns + st.ip === 1 ? '' : 's'}.`); return; }
    if (k === 'score') { openTab('learners', 'score-next'); return; }
    if (k.startsWith('q:')) { openTab('questions', 'q:' + k.slice(2)); return; }
    openTab(k);
  }
  function redraw() { const y = scrollY, id = document.activeElement?.id; draw(); scrollTo(0, y); if (id) { const el = document.getElementById(id); if (el) { el.focus(); if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length); } } }
  function toast(msg) {
    let region = document.querySelector('.rx-toasts');
    if (!region) { region = document.createElement('div'); region.className = 'toast-region rx-toasts'; region.setAttribute('role', 'status'); document.body.appendChild(region); }
    region.innerHTML = `<div class="toast toast-success"><p class="text-body-base">${esc(msg)}</p></div>`;
    setTimeout(() => { region.innerHTML = ''; }, 3200);
  }

  function mount() {
    const host = document.querySelector('.ev-report');
    if (!host || !window.capEvidence) { setTimeout(mount, 150); return; }
    main = host.parentElement;
    if (main.querySelector('.rx')) return;
    root = document.createElement('section'); root.className = 'rx'; root.setAttribute('aria-label', 'Results');
    main.prepend(root);
    if (params.has('score')) { tab = 'learners'; main.dataset.rxReport = '1'; }
    else if (params.has('question')) tab = 'questions';
    else { const p = TABS.find(x => x[2] === params.get('tab')); if (p && params.has('form')) tab = p[0]; }
    main.dataset.rxView = main.dataset.rxReport ? tab : 'summary';
    if (params.has('question')) V.qf = +params.get('question');
    root.addEventListener('click', onClick);
    root.addEventListener('input', e => { const id = e.target.dataset.rxSearch; if (!id) return; V[id.slice(3)] = e.target.value; redraw(); });
    root.addEventListener('change', e => {
      if (e.target.id !== 'rx-class') return;
      const url = new URL(location.href); url.searchParams.set('class', e.target.value); url.searchParams.delete('form'); location.href = url;
    });
    root.addEventListener('pointerover', e => { const mo = e.target.closest('[data-rx-month]'); if (mo && +mo.dataset.rxMonth !== sel) { sel = +mo.dataset.rxMonth; draw(); } });
    draw();
  }
  window.addEventListener('load', () => setTimeout(mount, 250));
})();
