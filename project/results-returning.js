/* 17 Dec 2026: Results for a returning educator (designer mock-up). 20 Dec 2026: every other view redrawn, see below.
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
    if (then && then.startsWith('q:')) { V.qf = +then.slice(2); V.qopen = true; }
    if (then === 'score-next') { const {form} = data(); main.dataset.rxView = k; main.dataset.rxReport = '1'; fire('pick-form:' + form.id); fire('tab:' + t[2]); fire(then); }
    draw();
    root.querySelector(`[data-rx-tab="${k}"]`)?.focus({preventScroll: true});
  }

  function tile({tone, solid, icon, label, value, ctx, pct, bar, action, act}) {
    // 20 Dec (designer): calmer tiles. Plain white cards; the colour stays only in the bar.
    return `<a href="#" class="card rx-tile rx-tile-plain" data-rx-act="${act}">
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
      tile({tone: 'tint-red', icon: 'target', label: 'Most missed question', value: missed && missed.none ? `Q${missed.i + 1}` : 'None', ctx: missed && missed.none ? `${missed.none} of ${missed.n} incorrect` : 'No incorrect answers yet', pct: missed && missed.n ? Math.round(100 * missed.none / missed.n) : 0, bar: 'progress-destructive', action: missed && missed.none ? `Plan a reteach for Q${missed.i + 1}` : 'Review questions', act: missed && missed.none ? 'plan:' + missed.i : 'questions'})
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

  /* 20 Dec 2026 (designer mock-ups results-teacher-1..7): every Results view answers one question a teacher asks.
     Learners = item-by-learner response grid; Items = who answered what; Evidence by standard = a calm list;
     History = each assessment on its own. Three drill-down pages open from them: one learner's work, Score responses
     (names hidden) and Plan next steps (temporary groups built from responses). Same data and rules as the Summary. */
  const V = {lf: 'all', lsel: new Set(), lsort: 'name', lonly: false, lfocus: null, lq: null, lall: false, lterm: '', qs: 'order', qf: null, qterm: '', qall: false, qview: false,
    sf: undefined, ht: 'all', hterm: '', hsel: null, page: null, back: null, si: 0, hide: true, pick0: null, gsel: null, gextra: null, gout: {}, gdis: new Set(), dis: new Set(), notes: {}, fb: {}};
  const IC = {
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', dash: '<path d="M5 12h14"/>',
    back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    sort: '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>', eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
  };
  const hm = m => m == null ? '' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const face = (s, size = 'avatar-lg') => `<span class="avatar ${size} rx-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${s.idx % 5};--portrait-row:${Math.floor(s.idx / 5) % 2}"></span>`;
  const faces = (list, n = list.length) => list.length ? `<span class="rx2-faces">${list.slice(0, 4).map(s => face(s, 'avatar-sm')).join('')}${n > Math.min(4, list.length) ? `<span class="text-body-small text-muted-foreground">+${n - Math.min(4, list.length)}</span>` : ''}</span>` : '';
  const pill = (attr, on, label, n) => `<button type="button" class="btn btn-pill ${on ? '' : 'btn-secondary'}" ${attr} aria-pressed="${on}">${esc(label)}${n == null ? '' : ` <span class="rx-count">${n}</span>`}</button>`;
  const searchBox = (id, ph, val) => `<div class="search rx-search" role="search">${svg(IC.search, 'search-icon')}<input class="input search-input" type="search" id="${id}" data-rx-search="${id}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" value="${esc(val)}"></div>`;
  const meta = parts => `<span class="ovx-meta">${parts.filter(Boolean).map(p => `<span>${esc(p)}</span>`).join('')}</span>`;
  const cellState = (r, q) => !r || r.state === 'unattempted' || r.state === 'unanswered' ? 'blank' : r.state === 'pending' ? 'pending' : r.score === q.pts ? 'correct' : r.score > 0 ? 'partial' : 'wrong';
  const KIND = {mc: 'Multiple choice', written: 'Written', plot: 'Plot', drag: 'Drag', order: 'Order', tf: 'True or false'};
  const pts = n => `${n} ${n === 1 ? 'point' : 'points'}`;
  const STATE = {correct: 'Correct', partial: 'Partial credit', wrong: 'Incorrect', blank: 'Unanswered', pending: 'Awaiting scoring'};
  const glyph = st => st === 'correct' ? svg(IC.check) : st === 'wrong' ? svg(IC.x) : st === 'partial' ? '<span class="text-body-small font-semibold">½</span>' : st === 'blank' ? svg(IC.dash) : '<span class="rx2-dot"></span>';
  const cell = (st, label, attr = '') => attr ? `<button type="button" class="rx2-cell is-${st}" ${attr} aria-label="${esc(label)}">${glyph(st)}</button>` : `<span class="rx2-cell is-${st}" role="img" aria-label="${esc(label)}">${glyph(st)}</span>`;
  const seg = (n, cls) => n ? `<span class="rx-seg ${cls}" style="flex-grow:${n}"></span>` : '';
  const done = s => s.status === 'sc' || s.status === 'aw';
  const first = s => s.name.split(' ')[0];
  const backBtn = label => `<button type="button" class="btn btn-ghost btn-icon rx2-back" data-rx-act="back" aria-label="${esc(label)}">${svg(IC.back)}</button>`;
  const ins4 = (admin, qi) => admin && window.capEvidence.insights(admin).filter(i => i.kind === 'pattern' && (qi == null || i.qi === qi) && !V.dis.has(i.id)).sort((a, b) => b.students.length - a.students.length);
  const answerText = (q, r) => !r || r.state === 'unattempted' ? 'Not submitted' : r.state === 'unanswered' ? 'No answer' : q.kind === 'mc' ? `${'ABCDE'[r.opt]}, ${q.options[r.opt].t}` : r.state === 'pending' ? 'Written response' : `Written response, ${pts(r.score)}`;
  const legend = () => `<ul class="rx2-legend text-body-small" aria-label="Key">${['correct', 'partial', 'wrong', 'blank', 'pending'].map(k => `<li>${cell(k, STATE[k])}${STATE[k]}</li>`).join('')}</ul>`;

  /* ---------- 1. Learners: item-by-learner response grid ---------- */
  function learnersTab(d) {
    const {E, form, rows, st, qs} = d;
    const groups = {all: rows, sc: rows.filter(s => s.status === 'sc'), aw: rows.filter(s => s.status === 'aw'), ns: rows.filter(s => !done(s))};
    const term = V.lterm.trim().toLowerCase();
    const order = {name: (a, b) => a.name.localeCompare(b.name), points: (a, b) => (done(b) ? E.total(b) : -1) - (done(a) ? E.total(a) : -1) || a.name.localeCompare(b.name), status: (a, b) => 'aw sc ip ns'.indexOf(a.status) - 'aw sc ip ns'.indexOf(b.status) || a.name.localeCompare(b.name)};
    let list = groups[V.lf].filter(s => !term || s.name.toLowerCase().includes(term)).sort(order[V.lsort]);
    if (V.lonly) list = list.filter(s => V.lsel.has(s.idx));
    const shown = V.lall ? list : list.slice(0, 8);
    const sel = rows.filter(s => V.lsel.has(s.idx));
    const avg = st.scored ? Math.round(100 * st.avg / form.max) : null, open = st.ns + st.ip;
    const sortLabel = {name: 'Name A–Z', points: 'Points earned', status: 'Status'}[V.lsort];
    const head = qs.map(x => `<th scope="col" class="rx2-qcol${x.i === V.qf ? ' is-on' : ''}"><button type="button" class="rx2-qhead" data-rx-act="q:${x.i}" aria-label="Open Q${x.i + 1} in Items"><span class="text-body-small font-semibold">Q${x.i + 1}</span><span class="text-body-small text-muted-foreground">${x.q.pts > 1 ? pts(x.q.pts) : x.n ? Math.round(100 * x.full / x.n) + '%' : '–'}</span></button></th>`).join('');
    const body = shown.map(s => {
      const on = V.lsel.has(s.idx), p = done(s) ? E.total(s) : null, pend = s.resp.reduce((t, r, i) => t + (r.state === 'pending' ? form.qs[i].pts : 0), 0);
      const sub = s.submittedAt != null ? `Submitted ${shortDate(form.date)}, ${hm(s.submittedAt)}` : s.status === 'ip' ? 'In progress' : 'Not started';
      const cells = done(s) ? s.resp.map((r, i) => { const k = cellState(r, form.qs[i]); return `<td class="rx2-qcol${i === V.qf ? ' is-on' : ''}">${cell(k, `${s.name}, Q${i + 1}: ${STATE[k]}`, `data-rx-cell="${s.idx}:${i}"`)}</td>`; }).join('')
        : `<td colspan="${form.qs.length}"><span class="rx2-inline"><span class="badge badge-secondary">${s.status === 'ip' ? 'In progress' : 'Not started'}</span><button type="button" class="btn btn-link text-body-small rx2-link" data-rx-act="remind">Send reminder</button></span></td>`;
      return `<tr class="${on ? 'is-current' : ''}">
        <td class="rx-check"><input type="checkbox" class="checkbox" data-rx-pick="${s.idx}" aria-label="Select ${esc(s.name)}"${on ? ' checked' : ''}></td>
        <th scope="row"><button type="button" class="rx2-who" data-rx-learner="${s.idx}">${face(s)}<span class="rx-learner-copy"><span class="text-body-base font-semibold">${esc(s.name)}</span><span class="text-body-small text-muted-foreground">${esc(sub)}</span></span></button></th>
        <td class="rx2-nowrap">${p == null ? '<span class="text-muted-foreground">–</span>' : `<span class="text-body-base"><strong class="font-semibold">${p}</strong> <span class="text-muted-foreground">/ ${form.max}</span></span>${pend ? `<span class="text-body-small rx2-warn">+ up to ${pend} pending</span>` : ''}`}</td>
        ${cells}<td class="rx2-fill"></td><td class="rx2-nowrap text-muted-foreground rx2-right">${s.time ? s.time + ' min' : '–'}</td></tr>`;
    }).join('');
    return `<section class="card rx2-strip" aria-label="Class results"><div class="card-content">
        <dl class="rx2-kpis"><div><dt class="text-body-small text-muted-foreground">Average</dt><dd><strong class="text-heading font-semibold">${avg == null ? '–' : avg + '%'}</strong> <span class="text-body-base text-muted-foreground">of points</span></dd></div>
          <div><dt class="text-body-small text-muted-foreground">Median</dt><dd><strong class="text-heading font-semibold">${st.median ?? '–'}</strong> <span class="text-body-base text-muted-foreground">of ${form.max}</span></dd></div>
          <div><dt class="text-body-small text-muted-foreground">Range</dt><dd><strong class="text-heading font-semibold">${st.scored ? `${st.min}–${st.max}` : '–'}</strong></dd></div></dl>
        <p class="text-body-small text-muted-foreground rx2-note">Based on ${st.scored} of ${st.assigned} learners with fully scored results. ${st.aw} awaiting scoring and ${open} not submitted are left out, not counted as zero.</p></div></section>
      <section class="card rx-main-card" aria-label="Learners"><div class="card-content">
        <div class="rx-toolbar"><div class="rx-pills" role="group" aria-label="Filter learners">${pill('data-rx-lf="all"', V.lf === 'all', 'All', rows.length)}${pill('data-rx-lf="sc"', V.lf === 'sc', 'Scored', groups.sc.length)}${pill('data-rx-lf="aw"', V.lf === 'aw', 'Awaiting scoring', groups.aw.length)}${pill('data-rx-lf="ns"', V.lf === 'ns', 'Not submitted', groups.ns.length)}</div>
          <span class="rx2-tools"><button type="button" class="btn btn-pill btn-outline" data-rx-act="lsort" aria-label="Sort: ${sortLabel}. Change sort">${svg(IC.sort)}Sort: ${sortLabel}</button>${searchBox('rx-lterm', 'Search learners', V.lterm)}</span></div>
        ${sel.length ? `<div class="rx-selbar" role="status"><p class="text-body-base"><strong class="font-semibold">${sel.length} selected</strong> <span class="rx-selnames">${esc(sel.map(s => s.name).join(', '))}</span></p><button type="button" class="btn btn-ghost" data-rx-act="clear">Clear</button><button type="button" class="btn btn-inverse btn-outline" data-rx-act="compare" aria-pressed="${V.lonly}">${V.lonly ? 'Show everyone' : 'Compare responses'}</button><button type="button" class="btn btn-inverse" data-rx-act="group-sel">${svg(I.plus)}Create group</button></div>` : ''}
        <div class="table-wrap"><table class="table rx-table rx2-grid"><thead><tr><th scope="col"><span class="sr-only">Select</span></th><th scope="col">Learner</th><th scope="col">Points earned</th>${head}<th class="rx2-fill" aria-hidden="true"></th><th scope="col" class="rx2-right">Time</th></tr></thead>
          <tbody>${body || `<tr><td colspan="${form.qs.length + 5}" class="text-muted-foreground">No learners match.</td></tr>`}</tbody></table></div>
        <div class="rx-foot">${legend()}${list.length > 8 ? `<span class="rx2-inline"><span class="text-body-small text-muted-foreground">Showing ${shown.length} of ${list.length}</span><button type="button" class="btn btn-link rx2-link" data-rx-act="lall">${V.lall ? 'Show fewer' : 'Show all'}${svg(I.arrow)}</button></span>` : ''}</div>
      </div></section>
      <p class="text-body-small text-muted-foreground">Select a learner to see their work, a cell to open that response, or an item to open it in Items. The % under each item is the share of ${st.scored} fully scored learners who answered it correctly.</p>`;
  }

  /* ---------- 2. One learner's work ---------- */
  function learnerPage(d) {
    const {E, admin, form, rows, cls} = d;
    const sorted = [...rows].sort((a, b) => a.name.localeCompare(b.name));
    const s = rows.find(x => x.idx === V.lfocus) || sorted[0], at = sorted.indexOf(s);
    const st = s.resp.map((r, i) => cellState(r, form.qs[i]));
    const cnt = k => st.filter(x => x === k).length, ids = k => st.map((x, i) => x === k ? 'Q' + (i + 1) : '').filter(Boolean).join(', ');
    const pendI = st.indexOf('pending'), pendPts = s.resp.reduce((t, r, i) => t + (r.state === 'pending' ? form.qs[i].pts : 0), 0);
    const look = st.filter(x => x !== 'correct').length;
    const openQ = V.lq ?? st.findIndex(x => x === 'wrong');
    const filt = V.lsort2 === 'look' ? st.map((x, i) => x !== 'correct' ? i : -1).filter(i => i >= 0) : st.map((_, i) => i);
    const detail = i => {
      const q = form.qs[i], r = s.resp[i];
      if (q.kind !== 'mc' || r.opt == null) return '';
      const others = rows.filter(x => x !== s && x.status === 'sc' && x.resp[i].opt === r.opt).length;
      return `<div class="card rx2-open"><div class="card-content">
        <ul class="rx2-choices" role="list">${q.options.map((o, oi) => `<li class="rx2-choice${oi === q.key ? ' is-key' : ''}${oi === r.opt ? ' is-picked' : ''}"><span class="rx-letter${oi === q.key ? ' is-ok' : ''}">${'ABCDE'[oi]}</span><span class="text-body-base">${esc(o.t)}</span>${oi === q.key ? '<span class="badge badge-success">Correct answer</span>' : ''}${oi === r.opt && oi !== q.key ? `<span class="badge badge-destructive">${esc(first(s))}'s answer</span>` : ''}</li>`).join('')}</ul>
        ${oi(q, r) && others ? `<p class="text-body-small text-muted-foreground">${others} other learner${others === 1 ? '' : 's'} in ${esc(cls)} also chose ${esc(q.options[r.opt].t)}. <button type="button" class="btn btn-link text-body-small rx2-link" data-rx-act="q:${i}">See them in Items</button></p>` : ''}</div></div>`;
    };
    const oi = (q, r) => r.opt !== q.key;
    const badge = k => ({correct: 'badge-success', partial: 'badge-info', wrong: 'badge-destructive', blank: 'badge-secondary', pending: 'badge-warning'}[k]);
    const list = filt.map(i => {
      const q = form.qs[i], r = s.resp[i], k = st[i], open = i === openQ && k === 'wrong';
      const said = answerText(q, r), right = q.kind === 'mc' && k === 'wrong' ? q.options[q.key].t : '';
      const label = k === 'pending' ? STATE[k] : k === 'blank' ? STATE[k] : `${STATE[k]}, ${pts(r.score || 0)}`;
      return `<li class="rx2-resp${open ? ' is-open' : ''}"><button type="button" class="rx2-resp-row" data-rx-lq="${i}" aria-expanded="${open}">${cell(k, STATE[k])}<span class="text-body-base font-semibold rx2-qn">Q${i + 1}</span>
          <span class="rx-learner-copy rx2-grow"><span class="text-body-base font-semibold">${esc(q.name)}</span><span class="text-body-small text-muted-foreground">Answered: <span class="text-foreground">${esc(said)}</span>${right ? ` <span class="rx2-ok">Correct: ${esc(right)}</span>` : ''}</span></span>
          <span class="badge ${badge(k)}">${esc(label)}</span></button>${k === 'pending' ? `<button type="button" class="btn btn-sm rx2-score" data-rx-act="score">Score</button>` : ''}
        ${open ? detail(i) : ''}</li>`;
    }).join('');
    const ins = E.insights(admin).filter(x => x.kind === 'pattern' && x.students.includes(s.name) && !V.dis.has(x.id + ':' + s.idx));
    const groupsIn = groupsFor(d).filter(g => g.members.some(m => m.idx === s.idx));
    const past = E.adminsFor(E.MY_SCHOOL, cls).filter(a => a !== admin && !a.form.scheduled).map(a => ({a, x: a.students.find(y => y.name === s.name)})).filter(p => p.x && p.x.status === 'sc');
    const saw = ins.length ? ins.map(x => `on Q${x.qi + 1} ${first(s)} chose ${form.qs[x.qi].options[x.oi].t} where ${form.qs[x.qi].options[form.qs[x.qi].key].t} is correct`).join(', and ') : '';
    const okQs = st.map((x, i) => x === 'correct' ? 'Q' + (i + 1) : '').filter(Boolean);
    return `<div class="rx2-pagehead">${backBtn('Back to Results')}${face(s, 'avatar-lg rx2-face-xl')}<div class="rx2-grow"><h1 class="text-heading font-semibold">${esc(s.name)}</h1><p class="text-body-base text-muted-foreground">${meta([cls, form.title, admin.version])}</p></div>
        <span class="rx2-inline"><span class="text-body-small text-muted-foreground">Learner ${at + 1} of ${sorted.length}</span><button type="button" class="btn btn-outline btn-icon btn-pill" data-rx-step="-1" aria-label="Previous learner"${at ? '' : ' disabled'}>${svg(IC.left)}</button><button type="button" class="btn btn-outline btn-icon btn-pill" data-rx-step="1" aria-label="Next learner"${at < sorted.length - 1 ? '' : ' disabled'}>${svg(IC.right)}</button>
        <button type="button" class="btn btn-outline btn-pill" data-rx-act="export">${svg(I.doc)}Export for family</button></span></div>
      <div class="rx2-two">
        <div class="rx2-col">
          <section class="card" aria-label="${esc(s.name)} at a glance"><div class="card-content"><dl class="rx2-facts">
            <div><dt class="text-body-small text-muted-foreground">Points earned</dt><dd><strong class="text-heading font-semibold">${done(s) ? E.total(s) : '–'}</strong> <span class="text-body-base text-muted-foreground">of ${form.max}${pendPts ? ' so far' : ''}</span></dd><dd class="text-body-small text-muted-foreground">${pendPts ? `Q${pendI + 1} (${pts(pendPts)}) not yet scored` : s.status === 'sc' ? 'Fully scored' : ''}</dd></div>
            <div><dt class="text-body-small text-muted-foreground">Correct</dt><dd><strong class="text-heading font-semibold">${done(s) ? cnt('correct') : '–'}</strong> <span class="text-body-base text-muted-foreground">of ${form.qs.length} items</span></dd></div>
            <div><dt class="text-body-small text-muted-foreground">Incorrect</dt><dd><strong class="text-heading font-semibold">${done(s) ? cnt('wrong') : '–'}</strong></dd><dd class="text-body-small text-muted-foreground">${done(s) ? ids('wrong') : ''}</dd></div>
            <div><dt class="text-body-small text-muted-foreground">Unanswered</dt><dd><strong class="text-heading font-semibold">${done(s) ? cnt('blank') : '–'}</strong></dd><dd class="text-body-small text-muted-foreground">${done(s) ? ids('blank') : ''}</dd></div>
            <div><dt class="text-body-small text-muted-foreground">Submitted</dt><dd><strong class="text-heading font-semibold">${s.submittedAt != null ? esc(shortDate(form.date)) : '–'}</strong></dd><dd class="text-body-small text-muted-foreground">${s.submittedAt != null ? meta([hm(s.submittedAt), s.time ? s.time + ' min' : '']) : s.status === 'ip' ? 'In progress' : 'Not started'}</dd></div></dl></div></section>
          <section class="card" aria-labelledby="rx2-resp-title"><div class="card-content">
            <div class="rx-side-head"><h2 class="text-body-base font-semibold" id="rx2-resp-title">Responses</h2>${done(s) ? `<span class="rx-pills">${pill('data-rx-l2="all"', V.lsort2 !== 'look', 'All', form.qs.length)}${pill('data-rx-l2="look"', V.lsort2 === 'look', 'Needs a look', look)}</span>` : ''}</div>
            ${done(s) ? `<ul class="rx2-resps" role="list">${list}</ul>` : `<p class="text-body-base text-muted-foreground">${esc(first(s))} has not submitted yet. <button type="button" class="btn btn-link rx2-link" data-rx-act="remind">Send a reminder</button></p>`}
          </div></section>
        </div>
        <div class="rx2-col">
          ${pendI >= 0 ? `<section class="card card-themed-solid rx2-dark" aria-labelledby="rx2-score-title"><div class="card-content"><div class="rx-insight-title"><span class="icon-chip" aria-hidden="true">${svg(IC.pen)}</span><h2 class="text-body-base font-semibold" id="rx2-score-title">1 response to score</h2></div>
            <p class="text-body-base">Q${pendI + 1}, ${esc(form.qs[pendI].name)}. ${esc(first(s))}'s points update when you score it.</p><button type="button" class="btn btn-inverse btn-lg" data-rx-act="score">Score Q${pendI + 1} now${svg(I.arrow)}</button></div></section>` : ''}
          ${ins.length ? `<section class="card" aria-labelledby="rx2-saw-title"><div class="card-content"><div class="rx-insight-title"><span class="icon-chip tint-accent-1" aria-hidden="true">${svg(IC.bulb)}</span><h2 class="text-body-base font-semibold" id="rx2-saw-title">What ${esc(first(s))}'s responses show</h2></div>
            <p class="text-body-base">${esc(saw.charAt(0).toUpperCase() + saw.slice(1))}.${okQs.length ? ` ${esc(first(s))} answered ${okQs.join(', ')} correctly.` : ''}</p>
            <p class="text-body-small text-muted-foreground">An observation from ${form.qs.length} responses, not a judgement of ability.</p>
            <span class="rx-head-actions"><button type="button" class="btn btn-link rx2-link" data-rx-act="q:${ins[0].qi}">Show me where${svg(I.arrow)}</button><button type="button" class="btn btn-link" data-rx-act="dis-saw:${ins.map(x => x.id).join(',')}">Dismiss</button></span></div></section>` : ''}
          <section class="card" aria-labelledby="rx2-grp-title"><div class="card-content"><h2 class="text-body-base font-semibold" id="rx2-grp-title">Groups</h2>
            ${groupsIn.length ? `<ul class="item-group" role="list">${groupsIn.map(g => `<li><button type="button" class="item item-soft rx2-item" data-rx-plan="${esc(g.id)}"><span class="item-content"><span class="item-title text-body-base font-semibold">${esc(g.title)}</span><span class="item-description text-body-small text-muted-foreground">${meta([`${g.members.length} learners`, g.from, g.custom ? 'your group' : 'suggested'])}</span></span><span class="btn btn-link rx2-link">Open</span></button></li>`).join('')}</ul>` : '<p class="text-body-small text-muted-foreground">Not in a group yet.</p>'}
            <button type="button" class="btn btn-link rx2-link" data-rx-act="group-one">${svg(I.plus)}Add ${esc(first(s))} to a group</button></div></section>
          <section class="card" aria-labelledby="rx2-past-title"><div class="card-content"><h2 class="text-body-base font-semibold" id="rx2-past-title">${esc(first(s))}'s other assessments</h2>
            <p class="text-body-small text-muted-foreground">Each result stands on its own. Different assessments are not compared.</p>
            ${past.length ? `<ul class="rx2-past" role="list">${past.map(p => `<li><button type="button" class="rx2-past-row" data-rx-pickform="${esc(p.a.form.id)}"><span class="text-body-small text-muted-foreground">${esc(shortDate(p.a.form.date))}</span><span class="text-body-base rx2-grow">${esc(p.a.form.title)}</span><span class="text-body-base text-muted-foreground">${E.total(p.x)} of ${p.a.form.max} points</span>${svg(I.up)}</button></li>`).join('')}</ul>` : '<p class="text-body-small text-muted-foreground">No other scored assessments this year.</p>'}</div></section>
          <section class="card" aria-labelledby="rx2-note-title"><div class="card-content"><label class="text-body-base font-semibold" id="rx2-note-title" for="rx2-note">Private note</label>
            <textarea class="textarea" id="rx2-note" data-rx-note="${s.idx}" placeholder="Only you can see this note">${esc(V.notes[s.idx] || '')}</textarea></div></section>
        </div></div>`;
  }

  /* ---------- 3. Items: who answered what ---------- */
  function questionsTab(d) {
    const {E, admin, form, rows, st, qs} = d;
    const term = V.qterm.trim().toLowerCase();
    let list = qs.filter(x => !term || (x.q.prompt + ' ' + x.q.name).toLowerCase().includes(term));
    if (V.qs === 'incorrect') list = [...list].sort((a, b) => b.none - a.none || a.i - b.i);
    if (V.qs === 'unanswered') list = [...list].sort((a, b) => b.unanswered - a.unanswered || a.i - b.i);
    if (V.qs === 'pending') list = list.filter(x => x.pending);
    const focus = qs[V.qf ?? [...qs].sort((a, b) => b.none - a.none)[0].i];
    /* 20 Dec (designer): items are full-width cards; the chosen item opens in a sheet from the right. */
    const shown = list;
    const rowsHtml = shown.map(x => {
      const on = V.qopen && x.i === focus.i;
      const cap = [`${x.full} correct`, x.partial && `${x.partial} partial`, `${x.none} incorrect`, x.unanswered && `${x.unanswered} blank`, x.pending && `${x.pending} to score`].filter(Boolean);
      return `<li><button type="button" class="item rx2-qrow rx2-qcard${on ? ' is-on' : ''}" data-rx-qf="${x.i}" aria-haspopup="dialog"><span class="rx-qchip${on ? ' is-on' : ''}">Q${x.i + 1}</span>
        <span class="item-content"><span class="item-title text-body-base font-semibold">${esc(x.q.name)}</span><span class="item-description text-body-small text-muted-foreground">${meta([x.q.std, KIND[x.q.kind] || x.q.kind, x.q.pts > 1 ? pts(x.q.pts) : ''])}</span></span>
        <span class="rx2-qbar"><span class="rx-stack" aria-hidden="true">${seg(x.full, 'is-correct')}${seg(x.partial, 'is-partial')}${seg(x.none, 'is-wrong')}${seg(x.unanswered, 'is-blank')}${seg(x.pending, 'is-pending')}</span><span class="text-body-small text-muted-foreground">${meta(cap)}</span></span></button></li>`;
    }).join('');
    const q = focus.q, ins = ins4(admin, focus.i)[0];
    const by = q.kind === 'mc' ? q.options.map((o, oi) => ({k: 'ABCDE'[oi], t: o.t, list: focus.options[oi], ok: oi === q.key, attr: `opt:${oi}`}))
      : [...focus.options.map((l, v) => ({k: v, t: pts(v), sub: q.rubric ? q.rubric[v].split(':')[0] : '', list: l, ok: v === q.pts, part: v > 0 && v < q.pts, attr: `pts:${v}`}))].reverse();
    const total = Math.max(1, focus.n);
    const opts = by.map(o => `<li class="rx2-opt${ins && o.attr === 'opt:' + ins.oi ? ' is-on' : ''}"><span class="rx-letter${o.ok && !V.qview ? ' is-ok' : ''}">${o.k}</span>
        <span class="rx-learner-copy rx2-optname"><span class="text-body-base font-semibold">${esc(o.t)}</span>${o.ok && !V.qview ? '<span><span class="badge badge-success">Correct answer</span></span>' : o.sub ? `<span class="text-body-small text-muted-foreground">${esc(o.sub)}</span>` : ''}</span>
        <span class="rx-optbar rx2-grow"><span class="${o.ok ? 'is-correct' : o.part ? 'is-soft' : 'rx2-wrongbar'}${ins && o.attr === 'opt:' + ins.oi ? ' is-strong' : ''}" style="inline-size:${Math.round(100 * o.list.length / total)}%"></span></span>
        <strong class="text-body-base font-semibold rx2-num">${o.list.length}</strong><span class="rx2-facecol">${faces(o.list)}</span>
        <span class="rx2-selcol">${o.list.length && !o.ok ? `<button type="button" class="btn btn-link rx2-link" data-rx-selq="${focus.i}:${o.attr}">Select ${o.list.length}</button>` : ''}</span></li>`).join('');
    const at = qs.indexOf(focus);
    const panel = `<section class="card rx2-qdetail" aria-label="Q${focus.i + 1}"><div class="card-content">
        <div class="rx-side-head"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-act="sheetclose" aria-label="Close">${svg(IC.x || '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button><span class="rx2-inline"><span class="badge badge-theme-light">${meta([`Q${focus.i + 1}`, KIND[q.kind] || q.kind, pts(q.pts)])}</span><span class="badge badge-secondary">${esc(q.std)}</span></span>
          <span class="rx2-inline"><button type="button" class="btn btn-outline btn-pill btn-sm" data-rx-act="qview" aria-pressed="${V.qview}">${svg(IC.eye)}Learner view</button><button type="button" class="btn btn-outline btn-icon btn-pill btn-sm" data-rx-qf="${Math.max(0, at - 1)}" aria-label="Previous item"${at ? '' : ' disabled'}>${svg(IC.left)}</button><button type="button" class="btn btn-outline btn-icon btn-pill btn-sm" data-rx-qf="${Math.min(qs.length - 1, at + 1)}" aria-label="Next item"${at < qs.length - 1 ? '' : ' disabled'}>${svg(IC.right)}</button></span></div>
        <h2 class="text-heading font-semibold">${esc(q.prompt)}</h2>
        <dl class="rx2-qstats"><div><dd><strong class="text-heading font-semibold">${focus.full}</strong> <span class="text-body-base text-muted-foreground">of ${focus.n} correct</span></dd></div><div><dd><strong class="text-heading font-semibold">${focus.none + focus.partial}</strong> <span class="text-body-base text-muted-foreground">${focus.partial ? 'partly or not correct' : 'incorrect'}</span></dd></div><div><dd><strong class="text-heading font-semibold">${focus.unanswered}</strong> <span class="text-body-base text-muted-foreground">unanswered</span></dd></div>${focus.pending ? `<div><dd><strong class="text-heading font-semibold">${focus.pending}</strong> <span class="text-body-base text-muted-foreground">to score</span></dd></div>` : ''}</dl>
        <h3 class="text-body-base font-semibold">Who answered what</h3>
        <ul class="rx2-opts" role="list">${opts}</ul>
        ${ins ? `<div class="rx-insight"><span class="icon-chip ovx-chip" aria-hidden="true">${svg(IC.bulb)}</span><div class="rx2-grow"><p class="text-body-base font-semibold">${ins.students.length} learners chose ${esc(q.options[ins.oi].t)} instead of ${esc(q.options[q.key].t)}</p><p class="text-body-base">${esc(ins.interpretation)}</p>
          <span class="rx-head-actions"><button type="button" class="btn btn-link rx2-link" data-rx-selq="${focus.i}:opt:${ins.oi}">Show me where${svg(I.arrow)}</button><button type="button" class="btn btn-link rx2-link" data-rx-plan="${esc(ins.id)}">Suggested activity</button><button type="button" class="btn btn-link" data-rx-act="dis:${esc(ins.id)}">Dismiss</button></span></div></div>` : ''}
        <div class="rx2-foot"><p class="text-body-small text-muted-foreground">${meta([`${focus.n} scored responses`, focus.pending ? `${focus.pending} awaiting scoring` : (q.kind === 'mc' ? 'all scored automatically' : 'scored with a rubric'), admin.version])}</p>
          <span class="rx-head-actions"><button type="button" class="btn btn-outline btn-lg" data-rx-selq="${focus.i}:wrong">Review ${focus.n - focus.full} responses</button>${ins ? `<button type="button" class="btn btn-lg" data-rx-plan="${esc(ins.id)}">${svg(I.users)}Group the ${ins.students.length} who chose ${'ABCDE'[ins.oi]}</button>` : focus.pending ? `<button type="button" class="btn btn-lg" data-rx-act="score">Score ${focus.pending} responses${svg(I.arrow)}</button>` : `<button type="button" class="btn btn-lg" data-rx-selq="${focus.i}:wrong">${svg(I.users)}Group learners who missed it</button>`}</span></div>
      </div></section>`;
    return `<div class="rx2-qfull">
      <section class="card rx-main-card" aria-label="Items"><div class="card-content">
        <div class="rx-pills" role="group" aria-label="Sort items">${pill('data-rx-qs="order"', V.qs === 'order', 'In order')}${pill('data-rx-qs="incorrect"', V.qs === 'incorrect', 'Most incorrect')}${pill('data-rx-qs="unanswered"', V.qs === 'unanswered', 'Most unanswered')}${pill('data-rx-qs="pending"', V.qs === 'pending', 'To score', qs.filter(x => x.pending).length)}</div>
        <ul class="rx2-qgrid" role="list">${rowsHtml || '<li class="text-body-base text-muted-foreground">No items match.</li>'}</ul>
        <ul class="rx2-legend text-body-small" aria-label="Key"><li><span class="rx2-sw is-correct"></span>Correct</li><li><span class="rx2-sw is-wrong"></span>Incorrect</li><li><span class="rx2-sw is-blank"></span>Blank</li></ul>
      </div></section>${V.qopen ? sheet(panel, 'Q' + (focus.i + 1)) : ''}</div>`;
  }
  /* 20 Dec (designer): a sheet from the right with rounded corners, for an item or a standard. */
  function sheet(inner, label) { return `<div class="rx2-scrim" data-rx-act="sheetclose" aria-hidden="true"></div><div class="rx2-sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}</div>`; }

  /* ---------- 4. Evidence by standard ---------- */
  function standardsTab(d) {
    const {E, admin, form, rows, st, qs} = d;
    const list = E.standardStats(rows, form); V.sheetHtml = '';
    const openCode = V.sf === undefined ? list[0]?.code : V.sf;
    const worstOf = s => s.ids.map(i => qs[i]).sort((a, b) => (a.n ? a.full / a.n : 1) - (b.n ? b.full / b.n : 1))[0];
    const row = s => {
      const pct = s.possible ? Math.round(100 * s.earned / s.possible) : 0, on = s.code === openCode;
      const chips = s.ids.map(i => { const x = qs[i]; return `<span class="rx2-qpct"><span class="text-body-small font-semibold">Q${i + 1}</span><span class="text-body-small text-muted-foreground">${x.n ? Math.round(100 * x.full / x.n) + '%' : 'to score'}</span></span>`; }).join('');
      let more = '';
      if (V.sopen === s.code) {
        const w = worstOf(s), others = s.ids.map(i => qs[i]).filter(x => x !== w && x.n && x.full / x.n >= .6).map(x => 'Q' + (x.i + 1));
        const ins = ins4(admin, w.i)[0], wrong = w.n - w.full;
        more = `<div class="rx2-stdmore"><ul class="rx2-stdqs" role="list">${s.ids.map(i => { const x = qs[i], bad = x.n - x.full; return `<li><span class="text-body-base font-semibold rx2-qn">Q${i + 1}</span><span class="text-body-base rx2-stdname">${esc(x.q.name)}</span><span class="rx-stack rx2-grow" aria-hidden="true">${seg(x.full, 'is-correct')}${seg(x.partial, 'is-partial')}${seg(bad - x.partial, 'is-wrong')}</span><span class="text-body-small text-muted-foreground rx2-nowrap">${meta([`${x.full} correct`, x.partial ? `${x.partial} partial` : '', `${bad - x.partial} incorrect`])}</span></li>`; }).join('')}</ul>
          <div class="card rx2-obs"><div class="card-content"><div class="rx-insight-title"><span class="icon-chip tint-accent-1" aria-hidden="true">${svg(IC.bulb)}</span><p class="text-body-base font-semibold">Most missed points here came from Q${w.i + 1}</p></div>
            <p class="text-body-base">${ins ? `${ins.students.length} of ${w.n} learners chose ${esc(w.q.options[ins.oi].t)} instead of ${esc(w.q.options[w.q.key].t)} on Q${w.i + 1}` : `${wrong} of ${w.n} learners did not get Q${w.i + 1} fully correct`}${others.length ? `, while ${others.join(' and ')} ${others.length === 1 ? 'was' : 'were'} mostly answered correctly` : ''}.${s.shared ? ' These items share one number line, so their responses are related.' : ''}</p>
            <span class="rx-head-actions"><button type="button" class="btn btn-link rx2-link" data-rx-act="q:${w.i}">Open Q${w.i + 1}${svg(I.arrow)}</button>${wrong ? `<button type="button" class="btn btn-link rx2-link" data-rx-selq="${w.i}:wrong">Group ${wrong} learners</button>` : ''}</span></div></div></div>`;
      }
      if (more) V.sheetHtml = `<section class="card rx2-stdsheet" aria-label="${esc(s.code)}"><div class="card-content"><div class="rx-side-head"><span class="rx2-inline"><span class="badge badge-theme-light">${esc(s.code)}</span><span class="text-body-base text-muted-foreground">${meta([`${s.earned} of ${s.possible} points`, `${pct}% earned`, `${s.students} learners`])}</span></span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-act="sheetclose" aria-label="Close">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button></div><h2 class="text-heading font-semibold">${esc(s.label)}</h2>${more}</div></section>`;
      return `<li class="rx2-std rx2-stdcard"><button type="button" class="rx2-std-row" data-rx-sopen="${esc(s.code)}" aria-haspopup="dialog">
          <span class="rx2-c1"><span class="badge badge-theme-light">${esc(s.code)}</span><span class="text-body-base font-semibold">${esc(s.label)}</span></span>
          <span class="rx2-c2"><span class="rx2-qpcts">${chips}</span><span class="text-body-small text-muted-foreground">${s.questions} ${s.questions === 1 ? 'item' : 'items'}, % answering correctly</span></span>
          <span class="rx2-c3 rx-learner-copy"><span class="text-body-base"><strong class="font-semibold">${s.earned} of ${s.possible}</strong> <span class="text-muted-foreground">points</span></span><span class="text-body-small text-muted-foreground">${pct}% of points earned</span></span>
          <span class="rx2-c4 rx-learner-copy"><span class="text-body-base font-semibold">${s.students} learners</span><span class="text-body-small text-muted-foreground">${meta([`${s.unanswered} unanswered`, s.pending ? `${s.pending} to score` : ''])}</span></span>
          <span class="rx2-c5">${s.questions <= 2 ? `<span class="rx2-based text-body-small">Based on ${s.questions === 1 ? '1 item' : s.questions + ' items'}</span>` : ''}</span></button></li>`;
    };
    return `<section class="card rx2-strip" aria-label="About this view"><div class="card-content rx2-noteline"><span class="icon-chip tint-accent-1" aria-hidden="true">${svg(IC.book)}</span><p class="text-body-base"><strong class="font-semibold">This assessment only.</strong> Points earned on the items tagged to each standard, from ${st.scored} of ${st.assigned} fully scored learners. This is evidence from these items, not a proficiency level. Standards are listed by code.</p></div></section>
      <section class="card rx-main-card" aria-label="Evidence by standard"><div class="card-content">
        <ul class="rx2-stds rx2-stdgrid" role="list">${list.map(row).join('')}</ul></div></section>${V.sheetHtml ? sheet(V.sheetHtml, V.sopen) : ''}
      <p class="text-body-small text-muted-foreground">A short assessment gives limited evidence. Consider it alongside other classroom work, especially for grading or placement decisions.</p>`;
  }

  /* ---------- 5. Score responses (names hidden) ---------- */
  /* 21 Dec (designer mock-up, forma-redesign/overview-modals/score-responses-page): the item and the queue sit in one tinted
     band; the response is large on the left; on the right, one card per scoring-guide level with a big score number, the
     suggested level marked with its reason, and one save button. */
  function queue(d) { const out = []; d.rows.filter(s => s.status === 'aw' || s.scoredNow).forEach(s => s.resp.forEach((r, qi) => { if (r.state === 'pending' || r.scoredNow) out.push({s, qi, r}); })); return out; }
  const FB_CHIPS = ['Look at where each fraction sits', 'Compare the size of the parts'];
  function scorePage(d) {
    const {admin, form, st} = d, Q = queue(d);
    const todo = Q.filter(x => x.r.state === 'pending'), cur = Q[Math.min(V.si, Math.max(0, Q.length - 1))];
    const eye = V.hide ? '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="m2 2 20 20"/>' : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
    const head = `<div class="rx2-pagehead rx3-head">${backBtn('Back to Results')}<div class="rx2-grow"><h1 class="text-heading font-semibold">Score responses</h1><p class="text-body-base text-muted-foreground">${meta([form.title, d.cls, shortDate(form.date)])}</p></div>
      <span class="card rx2-toggle rx3-toggle"><span class="card-content">${svg(eye)}<span class="text-body-base" id="rx2-hide">${V.hide ? 'Names hidden' : 'Names showing'}</span><button type="button" class="switch" role="switch" aria-checked="${V.hide}" data-rx-act="hide" aria-labelledby="rx2-hide"></button></span></span></div>`;
    if (!Q.length || !todo.length && !cur?.r.scoredNow) return `${head}<section class="card"><div class="card-content rx2-done"><span class="icon-chip tint-green" aria-hidden="true">${svg(IC.check)}</span><h2 class="text-heading font-semibold">Everything is scored</h2><p class="text-body-base text-muted-foreground">Class results now include ${st.scored} of ${st.assigned} learners.</p><button type="button" class="btn btn-lg" data-rx-act="back">Back to Results${svg(I.arrow)}</button></div></section>`;
    const q = form.qs[cur.qi], L = 'ABCDEFGHIJ', ci = Q.indexOf(cur), name = i => V.hide ? `Response ${L[i]}` : Q[i].s.name;
    if (V.pts == null && cur.r.state === 'pending') V.pts = cur.r.auto;
    const chosen = cur.r.state === 'pending' ? (V.pts ?? null) : cur.r.score;
    const levels = (q.rubric || []).map((t, v) => ({v, label: t.split(':')[0], text: (x => x.charAt(0).toUpperCase() + x.slice(1))(t.split(':').slice(1).join(':').trim())})).reverse();
    const sug = cur.r.auto, why = q.why?.[sug];
    const ndone = Q.filter(x => x.r.state !== 'pending').length, mins = Math.max(1, todo.length);
    const answer = q.samples[cur.r.auto] || cur.r.text || '';
    const guide = levels.map(l => { const on = chosen === l.v, s = l.v === sug; return `<li><label class="rx3-level${on ? ' is-on' : ''}"><input type="radio" class="sr-only" name="rx2-pts" value="${l.v}" data-rx-pts="${l.v}"${on ? ' checked' : ''}><span class="rx3-num text-heading font-semibold" aria-hidden="true">${l.v}</span><span class="rx3-level-copy"><span class="rx3-level-top"><span class="text-body-small font-semibold">${esc(l.label)}<span class="sr-only">, ${pts(l.v)}</span></span>${s ? `<span class="badge rx3-sug">${'<span class="rx3-sugdot" aria-hidden="true"></span>'}Suggested</span>` : ''}</span><span class="text-body-small text-muted-foreground">${esc(l.text || l.label)}</span>${s ? `<span class="rx3-why text-body-small">Why: ${esc(why || `this response matches the ${l.label.toLowerCase()} description.`)} You decide the score.</span>` : ''}</span></label></li>`; }).join('');
    const chips = Q.map((x, i) => { const on = x === cur, ok = x.r.state !== 'pending'; return `<button type="button" class="rx3-chip text-body-small${on ? ' is-on' : ok ? ' is-done' : ''}" data-rx-si="${i}" aria-current="${on}" aria-label="${esc(name(i))}${ok ? `, scored ${x.r.score} of ${form.qs[x.qi].pts}` : ''}">${ok && !on ? svg(IC.check) : ''}${V.hide ? L[i] : esc(first(x.s))} · ${on ? 'now' : ok ? 'scored' : 'next'}</button>`; }).join('');
    const nav = (i, label, icon) => `<button type="button" class="btn btn-secondary btn-icon rx3-nav" ${i < 0 || i >= Q.length ? 'disabled' : `data-rx-si="${i}"`} aria-label="${label}">${svg(icon)}</button>`;
    const fbKey = cur.s.idx + ':' + cur.qi;
    return `${head}
      <section class="rx3-band" aria-label="Item being scored"><div class="rx3-band-copy"><ul class="rx3-pills" role="list"><li class="badge rx3-pill rx3-pill-dark">Q${cur.qi + 1}</li><li class="badge rx3-pill">${KIND[q.kind] === 'Written' ? 'Written response' : esc(KIND[q.kind] || q.kind)}</li><li class="badge rx3-pill">${pts(q.pts)}</li><li class="badge rx3-pill">${esc(q.std)}</li></ul><h2 class="text-body-base font-semibold" id="rx2-prompt">${esc(q.prompt)}</h2></div>
        <div class="rx3-queue"><div class="rx3-queue-top"><span class="text-body-base font-semibold">${ndone} of ${Q.length} scored</span><span class="text-body-small text-muted-foreground">${todo.length ? `~${mins} min left` : 'All scored'}</span></div><div class="rx3-chips" role="group" aria-label="Responses to score">${chips}</div></div></section>
      <div class="rx3-grid">
        <section class="card rx3-resp" aria-labelledby="rx3-resp-title"><div class="card-content">
          <div class="rx3-resp-head"><span class="rx3-letter text-body-base font-semibold" aria-hidden="true">${V.hide ? L[ci] : esc(cur.s.name[0])}</span><div class="rx2-grow"><h2 class="text-body-base font-semibold" id="rx3-resp-title">${esc(name(ci))}</h2><p class="text-body-small text-muted-foreground">${V.hide ? 'Learner hidden' : esc(d.cls)}${cur.s.submittedAt != null ? ` · submitted ${hm(cur.s.submittedAt)}` : ''}</p></div>
            <span class="rx2-btns">${nav(ci - 1, 'Previous response', '<path d="m15 18-6-6 6-6"/>')}${nav(ci + 1, 'Next response', '<path d="m9 18 6-6-6-6"/>')}</span></div>
          <div class="rx3-answer"><p class="text-body-small text-muted-foreground">Learner's answer</p><p class="text-heading rx3-quote">${answer ? `“${esc(answer)}”` : 'No written response.'}</p>${answer ? `<p class="text-body-small text-muted-foreground">${answer.split(/\s+/).length} words</p>` : ''}</div>
          <div class="field rx3-fb"><div class="rx3-fb-top"><label class="label" for="rx2-fb">Feedback for the learner</label><span class="text-body-small text-muted-foreground">Optional</span></div><textarea class="textarea" id="rx2-fb" data-rx-fb="${fbKey}" placeholder="Write a short note the learner sees with their result…">${esc(V.fb[fbKey] || '')}</textarea>
            <div class="rx3-fbchips">${FB_CHIPS.map(t => `<button type="button" class="badge rx3-fbchip" data-rx-fbchip="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div></div>
        </div></section>
        <section class="card rx3-score" aria-labelledby="rx2-guide"><div class="card-content">
          <div><h2 class="text-body-base font-semibold" id="rx2-guide">Pick a score</h2><p class="text-body-small text-muted-foreground">${meta(['Scoring guide', admin.version])}</p></div>
          <ul class="rx3-levels" role="radiogroup" aria-labelledby="rx2-guide">${guide}</ul>
          <div class="rx3-save"><button type="button" class="btn btn-lg rx2-wide" data-rx-act="save-score"${chosen == null ? ' disabled' : ''}>${chosen == null ? 'Pick a score' : `Save ${pts(chosen)} and ${todo.length > 1 || cur.r.state !== 'pending' ? 'next' : 'finish'}`}${svg(I.arrow)}</button>
          <p class="text-body-small text-muted-foreground rx2-center">${todo.length ? `Scoring ${todo.length === 1 ? 'it' : todo.length === 2 ? 'both' : 'all'} adds ${new Set(todo.map(x => x.s.idx)).size} ${new Set(todo.map(x => x.s.idx)).size === 1 ? 'learner' : 'learners'} to class results (${st.scored} → ${st.scored + new Set(todo.map(x => x.s.idx)).size})` : 'Class results are up to date'}</p></div>
        </div></section>
      </div>`;
  }
  function saveScore(d) {
    const Q = queue(d), cur = Q[Math.min(V.si, Q.length - 1)]; if (!cur || V.pts == null) return;
    const key = d.admin.id + ':' + cur.s.idx + ':' + cur.qi;
    try { const all = JSON.parse(localStorage.getItem('capEvScoresV1') || '{}'); all[key] = V.pts; localStorage.setItem('capEvScoresV1', JSON.stringify(all)); } catch {}
    cur.r.state = 'scored'; cur.r.score = V.pts; cur.r.scoredNow = true; cur.r.text = d.form.qs[cur.qi].samples?.[cur.r.auto] || cur.r.text; cur.s.scoredNow = true;
    if (cur.s.resp.every(r => r.state !== 'pending')) { cur.s.status = 'sc'; if (cur.s.scoredAt == null) cur.s.scoredAt = 840; }
    V.pts = null;
    const next = Q.findIndex((x, i) => i > Q.indexOf(cur) && x.r.state === 'pending'), any = Q.findIndex(x => x.r.state === 'pending');
    if (next >= 0) V.si = next; else if (any >= 0) V.si = any; else { Q.forEach(x => { delete x.r.scoredNow; delete x.s.scoredNow; }); V.si = 0; toast('All responses scored. Results are up to date.'); }
  }

  /* ---------- 6. Plan next steps: temporary groups from responses ---------- */
  const qt = t => /[a-z]{3}/i.test(t) ? `“${t}”` : t;
  function groupsFor(d) {
    const {E, admin, form, rows} = d, byName = n => rows.find(s => s.name === n);
    const pats = E.insights(admin).filter(i => i.kind === 'pattern');
    const reason = (s, g) => {
      const also = pats.filter(p => p !== g.src && p.students.includes(s.name)).map(p => `also chose ${qt(form.qs[p.qi].options[p.oi].t)} on Q${p.qi + 1}`);
      return [g.why(s), ...also].join(', ');
    };
    const out = pats.map(p => ({id: p.id, src: p, title: `Chose ${qt(form.qs[p.qi].options[p.oi].t)} instead of ${qt(form.qs[p.qi].options[form.qs[p.qi].key].t)}`, from: `From Q${p.qi + 1}, answer ${'ABCDE'[p.oi]}`,
      text: `These learners chose ${qt(form.qs[p.qi].options[p.oi].t)} on Q${p.qi + 1}. ${p.interpretation.split('. ')[0].replace(/\.?$/, '.')}`, std: form.qs[p.qi].std, qi: p.qi, action: p.action, followUp: p.followUp, title2: p.title,
      why: s => `Chose ${'ABCDE'[p.oi]} on Q${p.qi + 1}`, members: p.students.map(byName).filter(Boolean)}));
    const w = E.insights(admin).find(i => i.kind === 'written');
    if (w) out.push({id: w.id, src: w, title: 'Explained the order without the number line', from: `From Q${w.qi + 1}, partial credit`, text: w.interpretation, std: form.qs[w.qi].std, qi: w.qi, action: w.action, followUp: w.followUp, why: () => `1 of 2 points on Q${w.qi + 1}`, members: w.students.map(byName).filter(Boolean)});
    if (V.gextra) out.unshift({id: 'mine', custom: true, title: V.gextra.title, from: V.gextra.from, text: V.gextra.text, std: form.qs[V.gextra.qi ?? 0].std, qi: V.gextra.qi ?? 0, action: (out.find(g => g.qi === V.gextra.qi) || out[0] || {}).action || 'Talk through the items these learners missed, then ask them to try one similar item.', followUp: (out.find(g => g.qi === V.gextra.qi) || {}).followUp || '', why: V.gextra.why, members: V.gextra.ids.map(i => rows.find(s => s.idx === i)).filter(Boolean)});
    return out.filter(g => !V.gdis.has(g.id)).map(g => ({...g, members: g.members.filter(s => !(V.gout[g.id] || new Set()).has(s.idx)), reason: s => reason(s, g)}));
  }
  function planPage(d) {
    const {form, cls} = d, G = groupsFor(d), g = G.find(x => x.id === V.gsel) || G[0];
    const head = `<div class="rx2-pagehead">${backBtn('Back to Results')}<div class="rx2-grow"><h1 class="text-heading font-semibold">Plan next steps</h1><p class="text-body-base text-muted-foreground">${meta([`From ${form.title}`, cls, shortDate(form.date)])}</p></div><p class="text-body-small text-muted-foreground rx2-aside">Groups are temporary, only visible to you, and never shown to learners.</p></div>`;
    if (!g) return `${head}<section class="card"><div class="card-content rx2-done"><h2 class="text-heading font-semibold">No groups suggested</h2><p class="text-body-base text-muted-foreground">No response pattern was shared by three or more learners. Select learners on the Learners tab to make your own group.</p><button type="button" class="btn btn-lg" data-rx-act="learners">Open Learners${svg(I.arrow)}</button></div></section>`;
    const cards = G.map(x => { const on = x === g; return `<li><button type="button" class="card ${on ? 'card-selected' : ''} rx2-gcard" data-rx-plan="${esc(x.id)}" aria-pressed="${on}"><span class="card-content"><span class="rx-side-head"><span class="rx-learner-copy"><span class="text-body-base font-semibold">${esc(x.title)}</span><span class="text-body-small text-muted-foreground">${esc(x.from)}</span></span><span class="badge ${on ? 'badge-theme-light' : 'badge-secondary'}">${x.members.length} learners</span></span>${faces(x.members)}</span></button></li>`; }).join('');
    const shown = V.gall ? g.members : g.members.slice(0, 5);
    const acts = [[I.users, 'Small-group reteach, 15 min', g.action, 'Open activity', 'act-activity'], [I.doc, 'Gather more evidence', g.followUp ? `Try this follow-up item: “${g.followUp}”` : `Short items on ${g.std} from the Item Library.`, 'Preview items', 'act-items'], [IC.pen, 'Quick check-in', 'Ask each learner to explain their answer out loud or on a whiteboard. Record a note on their page.', 'Add notes', 'act-notes']];
    return `${head}<div class="rx2-plan">
      <div class="rx2-col"><p class="text-body-small text-muted-foreground font-semibold">Suggested from responses</p><ul class="rx2-gcards" role="list">${cards}</ul>
        <button type="button" class="btn btn-secondary btn-lg rx2-wide rx2-start" data-rx-act="learners">${svg(I.plus)}Start an empty group</button></div>
      <section class="card rx2-gdetail" aria-labelledby="rx2-g-title">
        <div class="card-content rx2-ghead"><div class="rx-side-head"><div><p class="text-body-small text-muted-foreground">Group</p><h2 class="text-heading font-semibold" id="rx2-g-title">${esc(g.title)}</h2></div><button type="button" class="btn btn-ghost" data-rx-act="gdis">Dismiss group</button></div>
          <p class="text-body-base">${esc(g.text)} <button type="button" class="btn btn-link rx2-link" data-rx-act="q:${g.qi}">Show me where</button></p></div>
        <div class="rx2-gbody">
          <div class="card-content"><div class="rx-side-head"><h3 class="text-body-base font-semibold">Learners, ${g.members.length}</h3><button type="button" class="btn btn-link rx2-link" data-rx-act="learners">${svg(I.plus)}Add</button></div>
            <ul class="rx2-members" role="list">${shown.map(s => `<li>${face(s)}<span class="rx-learner-copy rx2-grow"><span class="text-body-base font-semibold">${esc(s.name)}</span><span class="text-body-small text-muted-foreground">${esc(g.reason(s))}</span></span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-gout="${s.idx}" aria-label="Remove ${esc(s.name)} from this group">${svg(IC.x)}</button></li>`).join('')}</ul>
            ${g.members.length > 5 ? `<button type="button" class="btn btn-link text-body-small" data-rx-act="gall">${V.gall ? 'Show fewer' : `+ ${g.members.length - 5} more, each shows why they're here`}</button>` : ''}</div>
          <div class="card-content"><h3 class="text-body-base font-semibold">What you could do</h3>
            <ul class="item-group" role="list">${acts.map((a, i) => `<li class="item item-soft rx2-act${i === 1 ? ' is-on' : ''}"><span class="icon-chip" aria-hidden="true">${svg(a[0])}</span><span class="item-content"><span class="item-title text-body-base font-semibold">${esc(a[1])}</span><span class="item-description text-body-small">${esc(a[2])}</span><button type="button" class="btn btn-link text-body-small rx2-link" data-rx-act="${a[4]}">${esc(a[3])}${svg(I.arrow)}</button></span></li>`).join('')}</ul></div>
        </div>
        <div class="card-footer rx2-gfoot"><p class="text-body-small text-muted-foreground">Follow-up results stay separate from ${esc(shortDate(form.date))}. Finishing a follow-up isn't proof of improvement.</p><button type="button" class="btn btn-outline btn-lg" data-rx-act="gsave">Save group</button><a class="btn btn-lg" href="CAP-T04-Setup.dc.html?${new URLSearchParams({create: 'scratch', own: '1', from: 'results', form: form.id, grade: String(cls).match(/\d+/)?.[0] || '6', subject: 'Mathematics', std: g.std || '', intent: `Check the learners who ${g.title.charAt(0).toLowerCase() + g.title.slice(1)} (Q${g.qi + 1}) again.${g.followUp ? ' ' + g.followUp : ''}`, group: g.members.length})}">Create follow-up for ${g.members.length} learners${svg(I.arrow)}</a></div>
      </section></div>`;
  }

  /* ---------- 7. History ---------- */
  function historyTab(d) {
    const {E, cls, admin: latest} = d;
    const all = E.adminsFor(E.MY_SCHOOL, cls).filter(a => !a.form.scheduled).map(a => ({a, s: E.stats(a.students, a.form)})).filter(x => x.s.submitted);
    const types = [...new Set(all.map(x => x.a.form.type))];
    const term = V.hterm.trim().toLowerCase();
    const list = all.filter(x => (V.ht === 'all' || x.a.form.type === V.ht) && (!term || x.a.form.title.toLowerCase().includes(term))).sort((x, y) => y.a.form.iso.localeCompare(x.a.form.iso));
    const cur = all.find(x => x.a.id === V.hsel) || all.find(x => x.a.id === latest.id) || all[0];
    const TERMS = [[9, 11, 'Term 4', 'Oct – Dec'], [6, 8, 'Term 3', 'Jul – Sep'], [3, 5, 'Term 2', 'Apr – Jun'], [0, 2, 'Term 1', 'Jan – Mar']];
    const row = ({a, s}) => {
      const dt = new Date(a.form.iso + 'T12:00:00'), on = a === cur.a;
      return `<li><button type="button" class="item rx2-hrow${on ? ' is-on' : ''}" data-rx-hsel="${esc(a.id)}" aria-pressed="${on}">
        <span class="rx-hdate rx2-hdate${on ? ' is-on' : ''}"><span class="text-body-small font-semibold">${dt.toLocaleDateString('en-US', {month: 'short'}).toUpperCase()}</span><strong class="text-body-base font-semibold">${dt.getDate()}</strong></span>
        <span class="item-content"><span class="item-title text-body-base font-semibold">${esc(a.form.title)}</span><span class="item-description text-body-small text-muted-foreground">${meta([a.form.type, a.version, `${a.form.qs.length} items`, pts(a.form.max)])}</span></span>
        <span class="rx-learner-copy rx2-hstat"><span class="text-body-base font-semibold">${s.submitted} of ${s.assigned} submitted</span><span>${s.aw ? '<span class="badge badge-warning">Scoring in progress</span>' : '<span class="badge badge-success">Fully scored</span>'}</span></span>
        <span class="rx2-go" aria-hidden="true">${svg(I.up)}</span></button></li>`;
    };
    const groups = TERMS.map(([lo, hi, t, r]) => ({t, r, items: list.filter(x => { const m = +x.a.form.iso.slice(5, 7) - 1; return m >= lo && m <= hi; })})).filter(g => g.items.length);
    const {a, s} = cur, peak = Math.max(1, ...s.dist), pct = s.scored ? Math.round(100 * s.avg / a.form.max) : null;
    const preview = `<section class="card rx2-hprev" aria-labelledby="rx2-h-title"><div class="card-content">
      <div class="rx-side-head">${s.aw ? '<span class="badge badge-warning">Scoring in progress</span>' : '<span class="badge badge-success">Fully scored</span>'}<span class="text-body-small text-muted-foreground">${meta([shortDate(a.form.date), a.version])}</span></div>
      <div><h2 class="text-heading font-semibold" id="rx2-h-title">${esc(a.form.title)}</h2><p class="text-body-base text-muted-foreground">${meta([cls, a.form.subject, `${a.form.qs.length} items`, pts(a.form.max), a.rules === 'Scoring rules A' ? 'default scoring rules' : a.rules])}</p></div>
      <dl class="rx2-facts rx2-facts-4"><div><dt class="text-body-small text-muted-foreground">Assigned</dt><dd><strong class="text-heading font-semibold">${s.assigned}</strong></dd></div><div><dt class="text-body-small text-muted-foreground">Submitted</dt><dd><strong class="text-heading font-semibold">${s.submitted}</strong></dd></div><div><dt class="text-body-small text-muted-foreground">Fully scored</dt><dd><strong class="text-heading font-semibold">${s.scored}</strong></dd></div><div><dt class="text-body-small text-muted-foreground">Not submitted</dt><dd><strong class="text-heading font-semibold">${s.ns + s.ip}</strong></dd></div></dl>
      <div class="rx-side-head rx2-rule"><h3 class="text-body-base font-semibold">Points earned</h3><span class="text-body-small text-muted-foreground">${s.scored} scored learners</span></div>
      <div class="rx2-dist" role="img" aria-label="${esc(s.dist.map((n, v) => `${n} learners earned ${v} points`).join(', '))}">${s.dist.map((n, v) => `<span class="rx2-dcol"><span class="text-body-small text-muted-foreground">${n || ''}</span><span class="chart-bar chart-bar-soft rx2-dbar" style="--h:${Math.round(100 * n / peak)}"></span><span class="text-body-small text-muted-foreground">${v}</span></span>`).join('')}</div>
      <p class="text-body-small text-muted-foreground">Number of learners at each score, 0 to ${a.form.max} points</p>
      <dl class="rx2-facts rx2-facts-3"><div><dt class="text-body-small text-muted-foreground">Average</dt><dd class="text-body-base font-semibold">${pct == null ? '–' : pct + '% of points'}</dd></div><div><dt class="text-body-small text-muted-foreground">Median</dt><dd class="text-body-base font-semibold">${s.median ?? '–'} of ${a.form.max}</dd></div><div><dt class="text-body-small text-muted-foreground">Range</dt><dd class="text-body-base font-semibold">${s.scored ? `${s.min}–${s.max}` : '–'}</dd></div></dl>
      <span class="rx2-btns"><button type="button" class="btn btn-lg rx2-grow" data-rx-pickform="${esc(a.form.id)}">Open full results${svg(I.arrow)}</button><button type="button" class="btn btn-outline btn-lg" data-rx-act="export">${svg(I.doc)}Export</button></span>
    </div></section>`;
    return `<div class="rx2-hsplit"><section class="card rx-main-card" aria-label="History"><div class="card-content">
      <div class="rx-toolbar"><div class="rx-pills" role="group" aria-label="Filter by type">${pill('data-rx-ht="all"', V.ht === 'all', 'All types')}${types.map(t => pill(`data-rx-ht="${esc(t)}"`, V.ht === t, t)).join('')}</div>${searchBox('rx-hterm', 'Search assessments', V.hterm)}</div>
      ${groups.map(g => `<h2 class="rx-term text-body-small font-semibold">${meta([g.t, g.r])}</h2><ul class="item-group rx2-hlist" role="list">${g.items.map(row).join('')}</ul>`).join('') || '<p class="text-body-base text-muted-foreground">No assessments match.</p>'}
      <p class="text-body-small text-muted-foreground">Each assessment is shown on its own, with the version and scoring rules used when it was delivered. Different assessments are not combined or compared.</p>
    </div></section>${preview}</div>`;
  }

  function draw() {
    const d = data(), {E, cls, form, st, admin} = d;
    if (V.page) {
      const page = {learner: learnerPage, score: scorePage, plan: planPage}[V.page];
      root.innerHTML = `<div class="rx-body rx2-page rx2-page-${V.page}">${page(d)}</div>`;
      return;
    }
    // 20 Dec (designer): the class filter opens the same class picker as Overview's Change class (class-picker.js).
    const classBtn = `<button type="button" class="select select-md rx2-class" aria-haspopup="dialog" data-rx-classpick aria-label="Class: ${esc(cls)}, ${esc(form.subject)}"><span class="text-body-base">${esc(cls)}, ${esc(form.subject)}</span></button>`;
    const forms = E.adminsFor(E.MY_SCHOOL, cls).filter(a => !a.form.scheduled && E.stats(a.students, a.form).submitted);
    // 20 Dec (designer): the chosen assessment reads on one line, its title only.
    const picker = `<div class="dropdown dropdown-end rx2-asm-wrap"><button type="button" class="select select-md rx2-asm" aria-haspopup="menu" aria-expanded="false" aria-label="Assessment: ${esc(form.title)}"><span class="text-body-base rx2-asm-title">${esc(form.title)}</span></button>
      <div class="menu" role="menu" hidden>${forms.map(a => `<button type="button" class="menu-item" role="menuitemradio" aria-checked="${a === admin}" data-rx-pickform="${esc(a.form.id)}"><span class="rx-learner-copy"><span class="font-semibold">${esc(a.form.title)}</span><span class="text-muted-foreground">${meta([shortDate(a.form.date), a.version])}</span></span></button>`).join('')}</div></div>`;
    const body = {summary, learners: learnersTab, questions: questionsTab, standards: standardsTab, history: historyTab}[tab];
    root.innerHTML = `<div class="rx-head"><h1 class="text-heading font-semibold">Results</h1>
      <div class="rx-controls">${st.pending ? `<button type="button" class="btn btn-lg btn-tinted tint-orange" data-rx-act="score">${st.pending} need scoring${svg(I.arrow)}</button>` : ''}</div></div>
      <div class="rx-subhead rx2-subhead"><div class="tabs-list tabs-list-segmented" role="tablist" aria-label="Results views">${TABS.map(([k, t]) => `<button type="button" class="tab" role="tab" data-rx-tab="${k}" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}">${t}</button>`).join('')}</div>
        <div class="rx-controls rx-filters">${classBtn}${picker}</div></div>
      ${main.dataset.rxReport ? '' : `<div class="rx-body rx-view-${tab}" role="tabpanel" aria-label="${esc(TABS.find(x => x[0] === tab)[1])}">${body(d)}</div>`}`;
  }

  function go(page, back = true) { if (back) V.back = {tab, page: V.page}; V.page = page; draw(); scrollTo(0, 0); root.querySelector('.rx2-back')?.focus({preventScroll: true}); }
  function selectBy(d, qi, how) {
    const {form, rows} = d, q = form.qs[qi];
    const [k, v] = how.split(':');
    const pick = rows.filter(s => s.status === 'sc' && (k === 'opt' ? s.resp[qi].opt === +v : k === 'pts' ? s.resp[qi].score === +v : cellState(s.resp[qi], q) !== 'correct'));
    return {pick, label: k === 'opt' ? `Chose ${q.options[+v].t} on Q${qi + 1}` : k === 'pts' ? `${pts(+v)} on Q${qi + 1}` : `Did not get Q${qi + 1} fully correct`};
  }
  function onClick(e) {
    const d = () => data();
    const t = e.target.closest('[data-rx-tab]'); if (t) { V.page = null; V.qopen = false; V.sopen = null; openTab(t.dataset.rxTab); return; }
    const pk = e.target.closest('[data-rx-pick]'); if (pk) { const i = +pk.dataset.rxPick; V.lsel.has(i) ? V.lsel.delete(i) : V.lsel.add(i); if (!V.lsel.size) V.lonly = false; redraw(); return; }
    const set = (attr, key, num) => { const el = e.target.closest('[' + attr + ']'); if (!el) return false; const v = el.getAttribute(attr); V[key] = num ? +v : v; redraw(); return true; };
    if (e.target.closest('.rx2-qcard')) V.qopen = true;
    const so = e.target.closest('[data-rx-sopen]'); if (so) { V.sopen = so.dataset.rxSopen; redraw(); sheetFocus(); return; }
    if (set('data-rx-lf', 'lf') || set('data-rx-qs', 'qs') || (set('data-rx-qf', 'qf', 1) && (sheetFocus(), true)) || set('data-rx-ht', 'ht') || set('data-rx-hsel', 'hsel') || set('data-rx-l2', 'lsort2')) return;
    const si = e.target.closest('[data-rx-si]'); if (si) { V.si = +si.dataset.rxSi; V.pts = null; redraw(); return; }
    const lq = e.target.closest('[data-rx-lq]'); if (lq) { const i = +lq.dataset.rxLq; V.lq = V.lq === i ? -1 : i; redraw(); return; }
    const sf = e.target.closest('[data-rx-sf]'); if (sf && !e.target.closest('a')) { const c = sf.dataset.rxSf, cur = V.sf === undefined ? data().E.standardStats(data().rows, data().form)[0]?.code : V.sf; V.sf = cur === c ? null : c; redraw(); return; }
    const fbc = e.target.closest('[data-rx-fbchip]'); if (fbc) { const ta = root.querySelector('[data-rx-fb]'); if (ta) { const k = ta.dataset.rxFb, t = fbc.dataset.rxFbchip; V.fb[k] = (V.fb[k] ? V.fb[k].replace(/\s*$/, ' ') : '') + t + '.'; redraw(); } return; }
    const ptsEl = e.target.closest('[data-rx-pts]'); if (ptsEl && ptsEl.matches('input')) { V.pts = +ptsEl.dataset.rxPts; redraw(); return; }
    const lr = e.target.closest('[data-rx-learner]'); if (lr) { V.lfocus = +lr.dataset.rxLearner; V.lq = null; V.lsort2 = 'all'; go('learner'); return; }
    const ce = e.target.closest('[data-rx-cell]'); if (ce) { const [s, q] = ce.dataset.rxCell.split(':').map(Number); V.lfocus = s; V.lq = q; V.lsort2 = 'all'; go('learner'); return; }
    const stp = e.target.closest('[data-rx-step]'); if (stp) { const {rows} = d(), sorted = [...rows].sort((a, b) => a.name.localeCompare(b.name)), i = sorted.findIndex(s => s.idx === V.lfocus); const n = sorted[Math.max(0, Math.min(sorted.length - 1, (i < 0 ? 0 : i) + +stp.dataset.rxStep))]; V.lfocus = n.idx; V.lq = null; redraw(); return; }
    const sq = e.target.closest('[data-rx-selq]'); if (sq) { const [qi, ...how] = sq.dataset.rxSelq.split(':'); const {pick} = selectBy(d(), +qi, how.join(':')); V.lsel = new Set(pick.map(s => s.idx)); V.lonly = true; V.lf = 'all'; V.qf = +qi; V.page = null; openTab('learners'); return; }
    const pl = e.target.closest('[data-rx-plan]'); if (pl) { V.gsel = pl.dataset.rxPlan; V.gall = false; if (V.page === 'plan') redraw(); else go('plan'); return; }
    const go2 = e.target.closest('[data-rx-gout]'); if (go2) { const G = groupsFor(d()), g = G.find(x => x.id === V.gsel) || G[0]; (V.gout[g.id] ||= new Set()).add(+go2.dataset.rxGout); redraw(); return; }
    const pf = e.target.closest('[data-rx-pickform]'); if (pf) { e.preventDefault(); V.pick = pf.dataset.rxPickform; V.qf = V.lfocus = null; V.sf = undefined; V.hsel = null; V.page = null; V.lsel.clear(); V.lonly = false; openTab(tab === 'history' && pf.closest('.rx2-hprev') ? 'summary' : tab); return; }
    const mo = e.target.closest('[data-rx-month]'); if (mo) { sel = +mo.dataset.rxMonth; draw(); root.querySelector(`[data-rx-month="${sel}"]`)?.focus(); return; }
    const stu = e.target.closest('[data-rx-student]'); if (stu) { V.lfocus = +stu.dataset.rxStudent; V.lq = null; go('learner'); return; }
    const a = e.target.closest('[data-rx-act]'); if (!a) return;
    e.preventDefault();
    const k = a.dataset.rxAct;
    if (k === 'back') { const b = V.back; V.page = b && b.page && b.page !== V.page ? b.page : null; V.back = null; if (b && !V.page) tab = b.tab; draw(); scrollTo(0, 0); return; }
    if (k === 'all') { showAll = !showAll; draw(); root.querySelector('[data-rx-act="all"]')?.focus(); return; }
    if (k === 'lall' || k === 'qall' || k === 'gall') { V[k] = !V[k]; redraw(); return; }
    if (k === 'lsort') { V.lsort = {name: 'points', points: 'status', status: 'name'}[V.lsort]; redraw(); return; }
    if (k === 'clear') { V.lsel.clear(); V.lonly = false; redraw(); return; }
    if (k === 'compare') { V.lonly = !V.lonly; redraw(); return; }
    if (k === 'qview') { V.qview = !V.qview; redraw(); return; }
    if (k === 'sheetclose') { closeSheet(); return; }
    if (k === 'hide') { V.hide = !V.hide; redraw(); return; }
    if (k === 'save-score') { saveScore(d()); redraw(); return; }
    if (k === 'group-sel' || k === 'group-one') {
      const ids = k === 'group-one' ? [V.lfocus] : [...V.lsel], {form} = d();
      V.gextra = {title: 'Your group', from: `${ids.length} learner${ids.length === 1 ? '' : 's'} you picked`, text: 'A group you made from the Learners tab. Rename it, add or remove learners, then choose what to do next.', qi: V.qf ?? 0, ids, why: s => { const wrong = s.resp.map((r, i) => cellState(r, form.qs[i]) === 'wrong' ? 'Q' + (i + 1) : '').filter(Boolean); return wrong.length ? `Incorrect on ${wrong.join(', ')}` : 'Added by you'; }};
      V.gsel = 'mine'; V.gdis.delete('mine'); V.gout.mine = new Set(); go('plan'); return;
    }
    if (k === 'gdis') { const G = groupsFor(d()), g = G.find(x => x.id === V.gsel) || G[0]; if (g) { V.gdis.add(g.id); V.gsel = null; toast('Group dismissed.'); } redraw(); return; }
    if (k === 'gsave') { toast('Group saved. Only you can see it.'); return; }
    if (k === 'act-activity') { toast('Activity added to your plan for this group.'); return; }
    if (k === 'act-items') { location.href = 'CAP-T12-QuestionLibrary.dc.html'; return; }
    if (k === 'act-notes') { const G = groupsFor(d()), g = G.find(x => x.id === V.gsel) || G[0]; if (g?.members[0]) { V.lfocus = g.members[0].idx; V.lq = null; go('learner'); setTimeout(() => document.getElementById('rx2-note')?.focus(), 50); } return; }
    if (k === 'export') { toast('Export prepared. It follows the same reporting rules as this screen.'); return; }
    if (k.startsWith('dis:')) { V.dis.add(k.slice(4)); toast('Observation dismissed.'); redraw(); return; }
    if (k.startsWith('dis-saw:')) { k.slice(8).split(',').forEach(id => V.dis.add(id + ':' + V.lfocus)); redraw(); return; }
    if (k.startsWith('plan:')) { const qi = +k.slice(5), p = ins4(d().admin, qi)[0]; if (p) { V.gsel = p.id; go('plan'); } else { V.qf = qi; V.page = null; openTab('questions'); } return; }
    if (k === 'remind') { const {st} = d(); toast(`Reminder sent to ${st.ns + st.ip} learner${st.ns + st.ip === 1 ? '' : 's'}.`); return; }
    if (k === 'score') { const Q = queue(d()); V.si = Math.max(0, Q.findIndex(x => x.r.state === 'pending' && (V.page !== 'learner' || x.s.idx === V.lfocus))); V.pts = null; go('score'); return; }
    if (k.startsWith('q:')) { V.page = null; V.sopen = null; openTab('questions', 'q:' + k.slice(2)); return; }
    if (k.startsWith('lf:')) { V.lf = 'all'; V.page = null; openTab('learners'); return; }
    V.page = null; openTab(k);
  }
  function sheetFocus() { setTimeout(() => { const s = root.querySelector('.rx2-sheet'); if (s && !s.contains(document.activeElement)) s.querySelector('[data-rx-act="sheetclose"]')?.focus(); }); }
  function closeSheet() { const back = V.qopen ? `[data-rx-qf="${V.qf}"].rx2-qcard` : V.sopen ? `[data-rx-sopen="${V.sopen}"]` : ''; V.qopen = false; V.sopen = null; redraw(); if (back) root.querySelector(back)?.focus(); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && (V.qopen || V.sopen) && root?.querySelector('.rx2-sheet')) { e.preventDefault(); closeSheet(); } });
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
    if (params.has('score')) V.page = 'score';
    // 21 Dec (person): the shared search opens one learner's work directly.
    else if (params.has('learner')) { V.lfocus = +params.get('learner'); V.page = 'learner'; }
    else if (params.has('question')) tab = 'questions';
    else { const p = TABS.find(x => x[2] === params.get('tab') || x[0] === params.get('tab')); if (p && (params.has('form') || p[0] !== 'summary')) tab = p[0]; }
    main.dataset.rxView = 'summary';
    if (params.has('question')) V.qf = +params.get('question');
    root.addEventListener('click', onClick);
    root.addEventListener('input', e => {
      const id = e.target.dataset.rxSearch; if (id) { V[id.slice(3)] = e.target.value; redraw(); return; }
      if (e.target.dataset.rxNote) V.notes[e.target.dataset.rxNote] = e.target.value;
      if (e.target.dataset.rxFb) V.fb[e.target.dataset.rxFb] = e.target.value;
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-rx-classpick]'); if (!b || !window.capClassPicker) return;
      const d = data(), E = d.E, grade = c => Number((String(c).match(/\d+/) || [6])[0]);
      const classes = E.MY_CLASSES.map(c => ({grade: grade(c), subject: d.form.subject, cls: c, n: (E.adminsFor(E.MY_SCHOOL, c)[0]?.students || []).length || 24}));
      window.capClassPicker.open({classes, current: {cls: d.cls, subject: d.form.subject}, title: 'Choose a class', useLabel: 'Show results', note: 'Results show for this class.',
        onUse: c => { const url = new URL(location.href); url.searchParams.set('class', c.cls); url.searchParams.delete('form'); location.href = url; }}, b);
    });
    root.addEventListener('pointerover', e => { const mo = e.target.closest('[data-rx-month]'); if (mo && +mo.dataset.rxMonth !== sel) { sel = +mo.dataset.rxMonth; draw(); } });
    draw();
  }
  window.addEventListener('load', () => setTimeout(mount, 250));
})();
