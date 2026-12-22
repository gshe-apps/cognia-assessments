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

  const allAdmins = (E, cls) => [...E.adminsFor(E.MY_SCHOOL, cls), ...(E.pastFor ? E.pastFor(cls) : [])];
  /* 21 Dec (designer): item counts cover every learner who submitted. Only a written answer still waiting for a score is left out. */
  function itemStats(rows, q, i) {
    const sub = rows.filter(s => s.status === 'sc' || s.status === 'aw'), by = f => sub.filter(s => f(s.resp[i])), scored = by(r => r.state === 'scored');
    const full = scored.filter(s => s.resp[i].score === q.pts).length, partial = scored.filter(s => s.resp[i].score > 0 && s.resp[i].score < q.pts).length;
    const blank = by(r => r.state === 'unanswered'), pending = by(r => r.state === 'pending').length;
    return {i, q, n: scored.length + blank.length, full, partial, none: scored.length - full - partial, unanswered: blank.length, blank, pending,
      options: q.kind === 'mc' ? q.options.map((_, o) => by(r => r.opt === o)) : Array.from({length: q.pts + 1}, (_, v) => scored.filter(s => s.resp[i].score === v))};
  }
  function data() {
    const E = window.capEvidence;
    let cls = params.get('class') || E.MY_CLASSES[0];
    if (!E.MY_CLASSES.includes(cls)) cls = E.MY_CLASSES[0];
    const pick = (typeof V !== 'undefined' && V.pick) || params.get('form');
    const admin = (pick && allAdmins(E, cls).find(a => a.form.id === pick && E.stats(a.students, a.form).submitted)) || E.latestWithResults(cls) || E.adminsFor(E.MY_SCHOOL, cls)[0];
    const form = admin.form, rows = admin.students, st = E.stats(rows, form);
    const qs = form.qs.map((q, i) => itemStats(rows, q, i));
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
    if (then && then.startsWith('q:')) { V.qf = +then.slice(2); }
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
    const missed = [...qs].sort((a, b) => (b.n - b.full) - (a.n - a.full) || a.i - b.i)[0];
    const pend = st.pending;
    const tiles = [
      tile({solid: true, icon: 'chart', label: 'Class average', value: st.scored ? avg + '%' : 'Not yet', ctx: st.scored ? `of points, ${st.scored} of ${st.assigned} scored` : 'No fully scored work yet', pct: avg, bar: 'progress-inverse', action: 'Review results by question', act: 'questions'}),
      tile({tone: 'tint-green', icon: 'users', label: 'Submitted', value: `${st.submitted} of ${st.assigned}`, ctx: open ? `${open} not submitted` : 'Everyone submitted', pct: Math.round(100 * st.submitted / st.assigned), bar: 'progress-success', action: open ? `Remind ${open} learner${open === 1 ? '' : 's'}` : 'View learners', act: open ? 'remind' : 'learners'}),
      tile({tone: 'tint-orange', icon: 'clock', label: 'Awaiting scoring', value: pend ? `${pend} response${pend === 1 ? '' : 's'}` : 'All scored', ctx: pendingQ ? `Q${pendingQ.i + 1} written` : 'Nothing to score', pct: st.submitted ? Math.round(100 * st.scored / st.submitted) : 0, bar: 'progress-warning', action: pend ? 'Score now' : 'View scored work', act: pend ? 'score' : 'learners'}),
      tile({tone: 'tint-red', icon: 'target', label: 'Most missed question', value: missed && missed.none ? `Q${missed.i + 1}` : 'None', ctx: missed && missed.none ? `${missed.full} of ${missed.n} correct` : 'No incorrect answers yet', pct: missed && missed.n ? Math.round(100 * (missed.n - missed.full) / missed.n) : 0, bar: 'progress-destructive', action: missed && missed.none ? `Plan a reteach for Q${missed.i + 1}` : 'Review questions', act: missed && missed.none ? 'plan:' + missed.i : 'questions'})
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
        <span class="rx-head-actions"><button type="button" class="btn btn-ghost" data-rx-act="pick">Create group${svg(I.plus)}</button>
        <button type="button" class="btn btn-ghost" data-rx-act="all" aria-expanded="${showAll}">${showAll ? 'Show fewer' : 'Show all ' + rows.length}${svg(I.arrow)}</button></span></div>
      <div class="table-wrap"><table class="table rx-table"><thead><tr><th scope="col">Learner</th><th scope="col">Points</th><th scope="col">Incorrect</th><th scope="col">Unanswered</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Open</span></th></tr></thead>
      <tbody>${list.map(s => {
        const done = s.status === 'sc' || s.status === 'aw';
        const wrong = done ? s.resp.map((r, i) => r.state === 'scored' && r.score === 0 ? i : -1).filter(i => i >= 0) : [];
        const blank = done ? s.resp.map((r, i) => r.state === 'unanswered' ? i : -1).filter(i => i >= 0) : [];
        const pts = done ? d.E.total(s) + ' / ' + form.max : '–';
        return `<tr class="row-link" data-rx-student="${s.idx}"><th scope="row"><span class="rx-learner"><span class="avatar avatar-lg rx-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${(s.pic ?? s.idx) % 5};--portrait-row:${Math.floor((s.pic ?? s.idx) / 5) % 2}"></span><span class="text-body-base">${esc(s.name)}</span></span></th>
          <td class="font-semibold">${pts}${s.status === 'aw' ? ' <span class="text-body-small text-muted-foreground">so far</span>' : ''}</td><td>${done ? qn(wrong) : '–'}</td><td>${done ? qn(blank) : '–'}</td><td>${statusBadge(s)}</td>
          <td><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-student="${s.idx}" aria-label="Open ${esc(s.name)}">${svg(I.arrow)}</button></td></tr>`;
      }).join('')}</tbody></table></div></section>`;

    return `<div class="rx-tiles">${tiles}</div><div class="rx-mid">${chart}${priorities}</div>${learners}`;
  }

  /* 20 Dec 2026 (designer mock-ups results-teacher-1..7): every Results view answers one question a teacher asks.
     Learners = item-by-learner response grid; Items = who answered what; Evidence by standard = a calm list;
     History = each assessment on its own. Three drill-down pages open from them: one learner's work, Score responses
     (names hidden) and Plan next steps (temporary groups built from responses). Same data and rules as the Summary. */
  const V = {lf: 'all', lsel: new Set(), lsort: 'points', lonly: false, lpick: false, lwhy: '', lfocus: null, lq: null, lall: false, lterm: '', qf: null, qall: false,
    ssort: 'code', ht: 'all', hterm: '', hsel: null, hspan: 3, hall: false, page: null, back: null, si: 0, hide: true, pick0: null, gsel: null, gextra: null, gout: {}, gdis: new Set(), dis: new Set(), notes: {}, fb: {}};
  const IC = {
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', dash: '<path d="M5 12h14"/>',
    back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    sort: '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>', eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
  };
  const hm = m => m == null ? '' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const face = (s, size = 'avatar-lg') => `<span class="avatar ${size} rx-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${(s.pic ?? s.idx) % 5};--portrait-row:${Math.floor((s.pic ?? s.idx) / 5) % 2}"></span>`;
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

  /* ---------- 1. Learners: one card per learner, fewest points first ---------- */
  /* 21 Dec (designer mock-up results-learners-cards-v2): a class strip with the status filters, then cards with the points,
     one bar per item, what was missed and one factual line. The order is a plain sort on points, not a label. */
  const PAGE_N = 9;
  const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const patternLine = (d, s) => {
    const {form} = d, st = s.resp.map((r, i) => cellState(r, form.qs[i])), qn = k => st.map((x, i) => x === k ? 'Q' + (i + 1) : '').filter(Boolean);
    const blank = qn('blank'), pend = qn('pending');
    if (blank.length > 1) return `Left ${andList(blank)} blank${s.time ? `, finished in ${s.time} min` : ''}`;
    if (pend.length) return `${andList(pend)} written ${pend.length === 1 ? 'answer needs' : 'answers need'} your score`;
    if (s.note && form.id === 'nl') return s.note;
    const by = {}; st.forEach((x, i) => { if (x === 'wrong' || x === 'blank') (by[form.qs[i].std] ||= []).push('Q' + (i + 1)); });
    const top = Object.entries(by).sort((a, b) => b[1].length - a[1].length)[0];
    return top ? `${d.E.STANDARDS[top[0]] || top[0]} (${top[1].join(', ')})` : 'Every item correct';
  };
  const workUrl = (cls, form, s) => 'CAP-T13-Results.dc.html?' + new URLSearchParams({class: cls, form: form.id, learner: s.idx});
  function learnersTab(d) {
    const {E, form, rows, st, cls} = d;
    const groups = {all: rows, sc: rows.filter(s => s.status === 'sc'), aw: rows.filter(s => s.status === 'aw'), ns: rows.filter(s => !done(s))};
    const term = V.lterm.trim().toLowerCase();
    const order = {points: (a, b) => E.total(a) - E.total(b) || a.idx - b.idx, name: (a, b) => a.name.localeCompare(b.name), status: (a, b) => 'aw sc ip ns'.indexOf(a.status) - 'aw sc ip ns'.indexOf(b.status) || a.name.localeCompare(b.name)};
    const sortLabel = {points: 'Fewest points', name: 'Name A–Z', status: 'Status'}[V.lsort];
    const match = s => (!term || s.name.toLowerCase().includes(term)) && (!V.lonly || V.lsel.has(s.idx));
    const list = groups[V.lf].filter(s => done(s) && match(s)).sort(order[V.lsort]);
    const shown = V.lall || V.lonly ? list : list.slice(0, PAGE_N);
    const sel = rows.filter(s => V.lsel.has(s.idx)), out = groups.ns, choosing = V.lpick || sel.length > 0;
    const avg = st.scored ? Math.round(100 * st.avg / form.max) : null;
    const card = s => {
      const states = s.resp.map((r, i) => cellState(r, form.qs[i])), n = k => states.filter(x => x === k).length;
      const counts = [[n('wrong'), 'incorrect'], [n('partial'), 'partial'], [n('blank'), 'blank']].filter(x => x[0]);
      // 22 Dec (designer): the whole card opens the learner's work. While choosing a group, the whole card selects the learner.
      const open = choosing ? '<label class="rx4-lpick">' : `<a class="card-link" href="${esc(workUrl(cls, form, s))}" data-rx-learner="${s.idx}" aria-label="Open ${esc(s.name)}'s work, ${E.total(s)} of ${form.max} points">`;
      return `<li>${open}<div class="card rx4-lcard${V.lsel.has(s.idx) ? ' card-selected' : ''}"><div class="card-content">
        <div class="rx4-lhead">${choosing ? `<input type="checkbox" class="checkbox" data-rx-pick="${s.idx}" aria-label="Select ${esc(s.name)}"${V.lsel.has(s.idx) ? ' checked' : ''}>` : ''}${face(s)}<h3 class="text-body-base font-semibold">${esc(s.name)}</h3>${s.status === 'aw' ? '<span class="badge badge-warning">Awaiting scoring</span>' : ''}<p class="rx4-score"><strong class="text-heading font-semibold">${E.total(s)}</strong><span class="text-body-small text-muted-foreground">/${form.max}</span></p></div>
        <div class="rx4-bars" role="img" aria-label="${esc(states.map((k, i) => `Q${i + 1} ${STATE[k].toLowerCase()}`).join(', '))}">${states.map(k => `<span class="rx4-bar is-${k}"></span>`).join('')}</div>
        <p class="text-body-small text-muted-foreground rx4-counts">${counts.length ? counts.map(([c, l]) => `<span><strong class="text-body-small font-semibold">${c}</strong> ${l}</span>`).join('') : '<span>No incorrect or blank items</span>'}</p>
        <p class="text-body-base rx4-line">${esc(patternLine(d, s))}</p></div></div>${choosing ? '</label>' : '</a>'}</li>`;
    };
    const names = out.map(s => s.name), strip = out.length && !V.lonly && V.lf !== 'sc' && V.lf !== 'aw' ? `<section class="card rx4-missing" aria-label="Not submitted"><div class="card-content">
        <span class="rx2-faces">${out.slice(0, 4).map(s => face(s, 'avatar-sm')).join('')}</span>
        <p class="text-body-small"><strong class="text-body-small font-semibold">${esc(names.length > 3 ? names.slice(0, 2).join(', ') + ` and ${names.length - 2} others` : andList(names))}</strong> ${out.length === 1 ? 'has' : 'have'} not submitted. ${out.length === 1 ? 'This learner is' : 'They are'} left out of the average, not counted as zero.${form.closes ? ` Closes ${esc(form.closes)}.` : ''}</p>
        <button type="button" class="btn btn-ghost" data-rx-lf="${V.lf === 'ns' ? 'all' : 'ns'}">${V.lf === 'ns' ? 'Show all' : 'View'}</button><button type="button" class="btn" data-rx-act="remind">Remind ${out.length} learner${out.length === 1 ? '' : 's'}</button></div></section>` : '';
    const missingCards = V.lf === 'ns' ? out.filter(match).map(s => `<li class="card rx4-lcard"><div class="card-content"><div class="rx4-lhead">${face(s)}<h3 class="text-body-base font-semibold">${esc(s.name)}</h3><span class="badge badge-secondary">${s.status === 'ip' ? 'In progress' : 'Not started'}</span></div><p class="text-body-small text-muted-foreground">${esc(form.title)}</p></div></li>`).join('') : '';
    return `<section class="card rx4-strip" aria-label="Class results"><div class="card-content">
        <dl class="rx2-kpis"><div><dt class="text-body-small text-muted-foreground">Class average</dt><dd><strong class="text-heading font-semibold">${avg == null ? '–' : avg + '%'}</strong> <span class="text-body-small text-muted-foreground">of points</span></dd></div>
          <div><dt class="text-body-small text-muted-foreground">Median</dt><dd><strong class="text-heading font-semibold">${st.median ?? '–'}</strong> <span class="text-body-small text-muted-foreground">of ${form.max}</span></dd></div>
          <div><dt class="text-body-small text-muted-foreground">Range</dt><dd><strong class="text-heading font-semibold">${st.scored ? `${st.min}–${st.max}` : '–'}</strong></dd></div></dl>
        <div class="rx-pills" role="group" aria-label="Filter learners">${pill('data-rx-lf="all"', V.lf === 'all', 'All', rows.length)}${pill('data-rx-lf="sc"', V.lf === 'sc', 'Scored', groups.sc.length)}${pill('data-rx-lf="aw"', V.lf === 'aw', 'Awaiting scoring', groups.aw.length)}${pill('data-rx-lf="ns"', V.lf === 'ns', 'Not submitted', out.length)}</div></div></section>
      <div class="rx4-sechead"><div class="rx4-sectitle"><h2 class="text-body-base font-semibold">Learners to review</h2><span class="text-body-small text-muted-foreground">${{points: 'Fewest points first', name: 'By first name', status: 'Awaiting scoring first'}[V.lsort]}</span></div>
        <div class="rx4-tools">${searchBox('rx-lterm', 'Search learners', V.lterm)}<button type="button" class="btn btn-pill btn-outline" data-rx-act="lsort" aria-label="Sort: ${sortLabel}. Change sort">${svg(IC.sort)}Sort: ${sortLabel}</button></div></div>
      ${choosing ? `<div class="rx-selbar" role="status"><p class="text-body-base"><strong class="font-semibold">${sel.length ? sel.length + ' selected' : 'Choose learners for a group'}</strong> <span class="rx-selnames">${esc(V.lonly && V.lwhy ? V.lwhy : sel.slice(0, 5).map(s => s.name).join(', ') + (sel.length > 5 ? ` and ${sel.length - 5} more` : ''))}</span></p><button type="button" class="btn btn-ghost" data-rx-act="clear">${sel.length ? 'Clear' : 'Cancel'}</button>${sel.length ? `<button type="button" class="btn btn-inverse btn-outline" data-rx-act="compare" aria-pressed="${V.lonly}">${V.lonly ? 'Show everyone' : 'Show only these'}</button><button type="button" class="btn btn-inverse" data-rx-act="group-sel">${svg(I.plus)}Create group</button>` : ''}</div>` : ''}
      ${shown.length || missingCards ? `<ul class="rx4-lgrid" role="list">${missingCards || shown.map(card).join('')}</ul>` : '<p class="text-body-base text-muted-foreground">No learners match.</p>'}
      ${shown.length ? `<div class="rx-foot"><ul class="rx4-legend text-body-small text-muted-foreground" aria-label="Key">${['correct', ...(form.qs.some(q => q.pts > 1) ? ['partial'] : []), 'wrong', 'blank', 'pending'].map(k => `<li><span class="rx4-bar is-${k}" aria-hidden="true"></span>${STATE[k]}</li>`).join('')}</ul><p class="text-body-small text-muted-foreground rx4-counts"><span>Each bar is Q1 to Q${form.qs.length}</span><span>Showing ${shown.length} of ${list.length} submitted</span></p></div>` : ''}
      ${strip}
      ${list.length > PAGE_N && !V.lonly ? `<button type="button" class="btn btn-ghost rx4-more" data-rx-act="lall" aria-expanded="${V.lall}">${V.lall ? 'Show fewer learners' : `Show all ${list.length} learners`}${svg(I.arrow)}</button>` : ''}`;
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
      const others = rows.filter(x => x !== s && done(x) && x.resp[i].opt === r.opt).length;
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
  /* 21 Dec (designer mock-up results-questions-v3): the list on the left, most incorrect first, and the chosen item beside it
     with a count and the learners for every answer. Counts use every submitted response that has a score. */
  const Q_N = 10;
  const typeOf = q => q.type || KIND[q.kind] || q.kind;
  const missedFirst = (a, b) => (b.n - b.full) - (a.n - a.full) || b.i - a.i;
  const topWrong = x => x.q.kind === 'mc' ? x.q.options.map((o, oi) => ({o, oi, list: x.options[oi]})).filter(y => y.oi !== x.q.key && y.list.length).sort((a, b) => b.list.length - a.list.length)[0] : null;
  function questionsTab(d) {
    const {E, admin, form, rows, qs} = d;
    const sorted = [...qs].sort(missedFirst), focus = qs[V.qf ?? sorted[0].i] || sorted[0];
    const all = V.qall || sorted.indexOf(focus) >= Q_N, shown = all ? sorted : sorted.slice(0, Q_N);
    const rowsHtml = shown.map(x => {
      const on = x.i === focus.i;
      return `<li><button type="button" class="rx4-qrow${on ? ' is-on' : ''}" data-rx-qf="${x.i}" aria-pressed="${on}"><span class="rx4-qnum text-body-small font-semibold">Q${x.i + 1}</span>
        <span class="rx-learner-copy rx4-qname"><span class="text-body-small font-semibold">${esc(x.q.name)}</span><span class="text-body-small text-muted-foreground">${meta([typeOf(x.q), x.q.pts > 1 ? pts(x.q.pts) : '', x.q.std])}</span></span>
        <span class="rx4-qstat"><span class="rx4-track" aria-hidden="true"><span style="inline-size:${x.n ? 100 * x.full / x.n : 0}%"></span></span><span class="text-body-small rx4-counts"><span><strong class="text-body-small font-semibold">${x.full} of ${x.n}</strong> <span class="text-muted-foreground">correct</span></span>${x.pending ? `<span class="badge badge-warning">${x.pending} to score</span>` : ''}</span></span></button></li>`;
    }).join('');
    const q = focus.q, ins = ins4(admin, focus.i)[0], wrong = topWrong(focus), n = Math.max(1, focus.n);
    const answers = q.kind === 'mc' ? q.options.map((o, oi) => ({k: 'ABCDE'[oi], t: o.t, list: focus.options[oi], ok: oi === q.key}))
      : focus.options.map((l, v) => ({k: v, t: `${pts(v)}${q.rubric ? ', ' + q.rubric[v].split(':')[0].toLowerCase() : ''}`, list: l, ok: v === q.pts})).reverse();
    if (focus.unanswered) answers.push({k: q.kind === 'mc' ? 'ABCDE'[q.options.length] : '–', t: 'Left blank', list: focus.blank});
    if (focus.pending) answers.push({k: '?', t: 'Awaiting scoring', list: rows.filter(s => s.resp[focus.i].state === 'pending'), wait: true});
    const top = [...answers].filter(a => !a.wait).sort((a, b) => b.list.length - a.list.length)[0];
    const optRow = a => `<li class="rx4-opt"><div class="rx4-opthead"><span class="rx4-letter text-body-small font-semibold${a.ok ? ' is-ok' : ''}">${a.k}</span><span class="text-body-small font-semibold">${esc(a.t)}</span>${a.ok ? '<span class="badge badge-theme-light">Correct</span>' : ''}<strong class="text-body-small font-semibold rx4-n">${a.list.length}<span class="sr-only"> learners</span></strong></div>
        <span class="rx4-track${a.ok ? '' : ' is-soft'}" aria-hidden="true"><span style="inline-size:${100 * a.list.length / (n + focus.pending)}%"></span></span>
        ${a.list.length ? `<span class="rx2-faces" title="${esc(a.list.map(s => s.name).join(', '))}">${a.list.slice(0, 5).map(s => face(s, 'avatar-sm')).join('')}${a.list.length > 5 ? `<span class="text-body-small text-muted-foreground">+${a.list.length - 5}</span>` : ''}</span><span class="sr-only">${esc(a.list.map(s => s.name).join(', '))}</span>` : ''}</li>`;
    const line = q.line ? `<div class="rx4-line-box" role="img" aria-label="${esc(`Number line from 0 to ${q.line.max}. ` + q.options.map((o, i) => `${'ABCDE'[i]}: ${o.t}, ${focus.options[i].length} learners`).join('. '))}"><div class="rx4-axis" aria-hidden="true">${Array.from({length: q.line.max + 1}, (_, v) => `<span class="rx4-tick" style="--x:${100 * v / q.line.max}%"><span class="text-body-small">${v}</span></span>`).join('')}${q.options.map((o, i) => `<span class="rx4-flag text-body-small font-semibold${i === q.key ? ' is-ok' : ''}" style="--x:${100 * q.line.at[i] / q.line.max}%"><span>${'ABCDE'[i]}</span><span>${focus.options[i].length}</span></span>`).join('')}</div></div>` : '';
    const note = focus.pending && !wrong ? {b: `${focus.pending} written ${focus.pending === 1 ? 'answer needs' : 'answers need'} your score.`, t: 'They are left out of the counts above until you score them.', act: `<button type="button" class="btn" data-rx-act="score">Score ${focus.pending} responses</button>`, see: false}
      : wrong ? {b: `${wrong.list.length} learner${wrong.list.length === 1 ? '' : 's'} chose ${wrong.o.t}.`, t: `${ins && ins.oi === wrong.oi ? ins.interpretation.replace(/Some students/g, 'Some learners').replace(/these students/g, 'these learners') + ' ' : ''}Check their work before deciding.`, see: true,
        act: ins && ins.oi === wrong.oi && ins.students.length === wrong.list.length ? `<button type="button" class="btn" data-rx-plan="${esc(ins.id)}">Group these ${wrong.list.length}</button>` : `<button type="button" class="btn" data-rx-groupopt="${focus.i}:${wrong.oi}">Group ${wrong.list.length === 1 ? 'this learner' : 'these ' + wrong.list.length}</button>`} : null;
    if (note && q.line && wrong) note.b = `${wrong.list.length} learners ${wrong.o.t.replace(/^(\S+) placed/, 'placed $1')}.`;
    return `<div class="rx4-qsplit">
      <section class="card rx4-qlist" aria-label="Items"><div class="card-content"><ul class="rx4-qrows" role="list">${rowsHtml}</ul>
        <div class="rx4-qfoot text-body-small text-muted-foreground"><p class="text-body-small rx4-counts"><span>Most incorrect first</span><span>Showing ${shown.length} of ${qs.length}</span></p>${qs.length > Q_N && sorted.indexOf(focus) < Q_N ? `<button type="button" class="btn btn-link text-body-small font-semibold rx4-link" data-rx-act="qall" aria-expanded="${all}">${all ? 'Show fewer' : 'Show all'}</button>` : ''}</div></div></section>
      <section class="card rx4-qdetail" aria-labelledby="rx4-q-title"><div class="card-content">
        <div class="rx4-qtop"><p class="text-body-small font-semibold">${meta([`Q${focus.i + 1}`, typeOf(q), q.std, pts(q.pts)])}</p><a class="btn btn-link text-body-small font-semibold rx4-link" href="CAP-T12-QuestionLibrary.dc.html">Open in Item Library${svg(I.up)}</a></div>
        <div class="rx4-qtitle"><h2 class="text-heading font-semibold" id="rx4-q-title">${esc(q.prompt)}</h2><p class="text-body-small text-muted-foreground">Answered by ${focus.n + focus.pending - focus.unanswered} of ${focus.n + focus.pending} who submitted.${focus.unanswered ? ` ${focus.unanswered} left it blank.` : ''}${focus.pending ? ` ${focus.pending} to score.` : ''}</p></div>
        ${line}
        <dl class="rx2-kpis rx4-kpis"><div><dt class="text-body-small text-muted-foreground">Correct</dt><dd><strong class="text-heading font-semibold">${focus.full}</strong> <span class="text-body-small text-muted-foreground">of ${focus.n}</span></dd></div>${top && q.kind === 'mc' ? `<div><dt class="text-body-small text-muted-foreground">Most chosen</dt><dd><strong class="text-heading font-semibold">${top.k}</strong> <span class="text-body-small text-muted-foreground">${top.list.length} learners</span></dd></div>` : ''}<div><dt class="text-body-small text-muted-foreground">Blank</dt><dd><strong class="text-heading font-semibold">${focus.unanswered}</strong></dd></div></dl>
        <ul class="rx4-opts" role="list" aria-label="Who answered what">${answers.map(optRow).join('')}</ul>
        ${note ? `<div class="rx4-note"><p class="text-body-small"><strong class="text-body-small font-semibold">${esc(note.b)}</strong> ${esc(note.t)}</p><span class="rx4-noteacts">${note.see ? `<button type="button" class="btn btn-link text-body-small font-semibold rx4-link" data-rx-selq="${focus.i}:opt:${wrong.oi}">See responses</button>` : ''}${note.act}</span></div>` : ''}
      </div></section></div>`;
  }
  /* 20 Dec (designer): a sheet from the right with rounded corners, for an item or a standard. */
  function sheet(inner, label) { return `<div class="rx2-scrim" data-rx-act="sheetclose" aria-hidden="true"></div><div class="rx2-sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}</div>`; }

  /* ---------- 4. Evidence by standard ---------- */
  /* 21 Dec (designer mock-up results-evidence-v3): three facts, then one row per standard in code order. Points cover every
     scored answer from learners who submitted; blank and unscored answers are named, never counted as zero. */
  function standardRows(d) {
    const {form, rows, qs, E} = d, sub = rows.filter(done);
    return form.stds.map(code => {
      const ids = form.qs.map((q, i) => q.std === code ? i : -1).filter(i => i >= 0), cells = sub.flatMap(s => ids.map(i => ({s, i, r: s.resp[i]})));
      const counted = cells.filter(c => c.r.state === 'scored');
      return {code, label: E.STANDARDS[code] || code, ids, questions: ids.length, earned: counted.reduce((t, c) => t + (c.r.score || 0), 0), possible: counted.reduce((t, c) => t + form.qs[c.i].pts, 0),
        unanswered: cells.filter(c => c.r.state === 'unanswered').length, pending: cells.filter(c => c.r.state === 'pending').length, students: new Set(cells.filter(c => c.r.state !== 'unanswered').map(c => c.s.idx)).size, shared: ids.some(i => form.qs[i].shared), qs: ids.map(i => qs[i])};
    });
  }
  function standardSheet(d, s) {
    const {admin} = d, pct = s.possible ? Math.round(100 * s.earned / s.possible) : 0;
    const w = [...s.qs].sort((a, b) => (a.n ? a.full / a.n : 1) - (b.n ? b.full / b.n : 1))[0];
    const others = s.qs.filter(x => x !== w && x.n && x.full / x.n >= .6).map(x => 'Q' + (x.i + 1)), wrongN = w.n - w.full, tw = topWrong(w);
    return `<section class="card rx2-stdsheet" aria-label="${esc(s.code)}"><div class="card-content"><div class="rx-side-head"><span class="rx2-inline"><span class="badge badge-theme-light">${esc(s.code)}</span><span class="text-body-base text-muted-foreground">${meta([`${s.earned} of ${s.possible} points`, `${pct}% earned`, `${s.students} learners`])}</span></span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-act="sheetclose" aria-label="Close">${svg(IC.x)}</button></div><h2 class="text-heading font-semibold">${esc(s.label)}</h2>
      <div class="rx2-stdmore"><ul class="rx2-stdqs" role="list">${s.qs.map(x => { const bad = x.n - x.full - x.partial - x.unanswered; return `<li><span class="text-body-base font-semibold rx2-qn">Q${x.i + 1}</span><span class="text-body-base rx2-stdname">${esc(x.q.name)}</span><span class="rx4-track rx2-grow" aria-hidden="true"><span style="inline-size:${x.n ? 100 * x.full / x.n : 0}%"></span></span><span class="text-body-small text-muted-foreground rx2-nowrap">${meta([`${x.full} correct`, x.partial ? `${x.partial} partial` : '', `${bad} incorrect`, x.unanswered ? `${x.unanswered} blank` : '', x.pending ? `${x.pending} to score` : ''])}</span></li>`; }).join('')}</ul>
        <div class="card rx2-obs"><div class="card-content"><div class="rx-insight-title"><span class="icon-chip tint-accent-1" aria-hidden="true">${svg(IC.bulb)}</span><p class="text-body-base font-semibold">Most missed points here came from Q${w.i + 1}</p></div>
          <p class="text-body-base">${tw ? `${tw.list.length} of ${w.n} learners chose ${esc(tw.o.t)} instead of ${esc(w.q.options[w.q.key].t)} on Q${w.i + 1}` : `${wrongN} of ${w.n} learners did not get Q${w.i + 1} fully correct`}${others.length ? `, while ${andList(others)} ${others.length === 1 ? 'was' : 'were'} mostly answered correctly` : ''}.${s.shared ? ' These items share one number line, so their responses are related.' : ''}</p>
          <span class="rx-head-actions"><button type="button" class="btn btn-link rx2-link" data-rx-act="q:${w.i}">Open Q${w.i + 1}${svg(I.arrow)}</button>${wrongN ? `<button type="button" class="btn btn-link rx2-link" data-rx-selq="${w.i}:wrong">See ${wrongN} learners</button>` : ''}</span></div></div></div></div></section>`;
  }
  function standardsTab(d) {
    const {form, st} = d, list = standardRows(d), linked = form.qs.filter(q => q.std).length;
    const rowsOut = V.ssort === 'items' ? [...list].sort((a, b) => b.questions - a.questions || a.code.localeCompare(b.code)) : list;
    const single = list.filter(s => s.questions === 1).map(s => s.code), open = list.find(s => s.code === V.sopen);
    const fact = (icon, label, value) => `<div class="card rx4-fact"><div class="card-content"><span class="icon-chip rx4-chip" aria-hidden="true">${svg(icon)}</span><div><dt class="text-body-small text-muted-foreground">${label}</dt><dd class="text-heading font-semibold">${value}</dd></div></div></div>`;
    const row = s => `<tr class="row-link" data-rx-sopen="${esc(s.code)}"><th scope="row"><span class="badge badge-theme-light rx4-code">${esc(s.code)}</span></th>
        <td><span class="rx-learner-copy"><span class="text-body-base">${esc(s.label)}</span><span class="text-body-small text-muted-foreground">${s.ids.map(i => 'Q' + (i + 1)).join(', ')}</span></span></td>
        <td><span class="rx-learner-copy"><span class="text-body-small font-semibold">${s.questions} ${s.questions === 1 ? 'item' : 'items'}</span><span class="text-body-small text-muted-foreground">in this assessment</span></span></td>
        <td><span class="rx-learner-copy"><span class="text-body-small font-semibold">${s.students} learners</span><span class="text-body-small text-muted-foreground">with responses</span></span></td>
        <td class="rx4-pts"><span class="text-body-small"><strong class="text-body-base font-semibold">${s.earned}</strong> <span class="text-muted-foreground">of ${s.possible} points</span></span><span class="rx4-track" aria-hidden="true"><span style="inline-size:${s.possible ? 100 * s.earned / s.possible : 0}%"></span></span><span class="text-body-small text-muted-foreground rx4-counts">${s.unanswered || s.pending ? `${s.unanswered ? `<span>${s.unanswered} blank</span>` : ''}${s.pending ? `<span class="badge badge-warning">${s.pending} awaiting scoring</span>` : ''}` : '<span>All responses scored</span>'}</span></td>
        <td><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-sopen="${esc(s.code)}" aria-haspopup="dialog" aria-label="Open ${esc(s.code)}">${svg(I.arrow)}</button></td></tr>`;
    return `<dl class="rx4-facts">${fact(IC.book, 'Standards in this assessment', list.length)}${fact(I.doc, 'Items linked to a standard', `${linked} of ${form.qs.length}`)}${fact(I.clock, 'Responses awaiting scoring', st.pending)}</dl>
      <div class="rx4-sechead"><div class="rx4-sectitle"><h2 class="text-body-base font-semibold">Evidence by standard</h2><span class="text-body-small text-muted-foreground">Points earned by the ${st.submitted} learners who submitted, ${V.ssort === 'items' ? 'most items first' : 'in code order'}</span></div>
        <button type="button" class="btn btn-pill btn-outline" data-rx-act="ssort">${svg(IC.sort)}Sort: ${V.ssort === 'items' ? 'Most items' : 'Standard code'}</button></div>
      <div class="table-wrap"><table class="table rx4-stds"><thead><tr><th scope="col">Standard</th><th scope="col">Description</th><th scope="col">Items</th><th scope="col">Learners</th><th scope="col">Points earned</th><th scope="col"><span class="sr-only">Open</span></th></tr></thead><tbody>${rowsOut.map(row).join('')}</tbody></table></div>
      ${single.length ? `<div class="rx4-note"><p class="text-body-small"><strong class="text-body-small font-semibold">${esc(andList(single))} ${single.length === 1 ? 'is' : 'are each'} based on 1 item.</strong> One item tells you little on its own. Add a few more if you want a clearer picture.</p><a class="btn btn-link text-body-small font-semibold rx4-link" href="CAP-T12-QuestionLibrary.dc.html">Find items for ${single.length === 1 ? 'this' : 'these'}</a></div>` : ''}
      <p class="text-body-small text-muted-foreground">Points are shown per standard for this assessment only. Blank and unscored responses are not counted as zero.</p>${open ? sheet(standardSheet(d, open), open.code) : ''}`;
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
        <button type="button" class="btn btn-secondary btn-lg rx2-wide rx2-start" data-rx-act="pick">${svg(I.plus)}Start an empty group</button></div>
      <section class="card rx2-gdetail" aria-labelledby="rx2-g-title">
        <div class="card-content rx2-ghead"><div class="rx-side-head"><div><p class="text-body-small text-muted-foreground">Group</p><h2 class="text-heading font-semibold" id="rx2-g-title">${esc(g.title)}</h2></div><button type="button" class="btn btn-ghost" data-rx-act="gdis">Dismiss group</button></div>
          <p class="text-body-base">${esc(g.text)} <button type="button" class="btn btn-link rx2-link" data-rx-act="q:${g.qi}">Show me where</button></p></div>
        <div class="rx2-gbody">
          <div class="card-content"><div class="rx-side-head"><h3 class="text-body-base font-semibold">Learners, ${g.members.length}</h3><button type="button" class="btn btn-link rx2-link" data-rx-act="pick">${svg(I.plus)}Add</button></div>
            <ul class="rx2-members" role="list">${shown.map(s => `<li>${face(s)}<span class="rx-learner-copy rx2-grow"><span class="text-body-base font-semibold">${esc(s.name)}</span><span class="text-body-small text-muted-foreground">${esc(g.reason(s))}</span></span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-rx-gout="${s.idx}" aria-label="Remove ${esc(s.name)} from this group">${svg(IC.x)}</button></li>`).join('')}</ul>
            ${g.members.length > 5 ? `<button type="button" class="btn btn-link text-body-small" data-rx-act="gall">${V.gall ? 'Show fewer' : `+ ${g.members.length - 5} more, each shows why they're here`}</button>` : ''}</div>
          <div class="card-content"><h3 class="text-body-base font-semibold">What you could do</h3>
            <ul class="item-group" role="list">${acts.map((a, i) => `<li class="item item-soft rx2-act${i === 1 ? ' is-on' : ''}"><span class="icon-chip" aria-hidden="true">${svg(a[0])}</span><span class="item-content"><span class="item-title text-body-base font-semibold">${esc(a[1])}</span><span class="item-description text-body-small">${esc(a[2])}</span><button type="button" class="btn btn-link text-body-small rx2-link" data-rx-act="${a[4]}">${esc(a[3])}${svg(I.arrow)}</button></span></li>`).join('')}</ul></div>
        </div>
        <div class="card-footer rx2-gfoot"><p class="text-body-small text-muted-foreground">Follow-up results stay separate from ${esc(shortDate(form.date))}. Finishing a follow-up isn't proof of improvement.</p><button type="button" class="btn btn-outline btn-lg" data-rx-act="gsave">Save group</button><a class="btn btn-lg" href="CAP-T04-Setup.dc.html?${new URLSearchParams({create: 'scratch', own: '1', from: 'results', form: form.id, grade: String(cls).match(/\d+/)?.[0] || '6', subject: 'Mathematics', std: g.std || '', intent: `Check the learners who ${g.title.charAt(0).toLowerCase() + g.title.slice(1)} (Q${g.qi + 1}) again.${g.followUp ? ' ' + g.followUp : ''}`, group: g.members.length})}">Create follow-up for ${g.members.length} learners${svg(I.arrow)}</a></div>
      </section></div>`;
  }

  /* ---------- 7. History ---------- */
  /* 21 Dec (designer mock-up results-history): every assessment for the class by week, with one shown beside the list.
     Each stands on its own: no trend, comparison or combined score. */
  const DAYMS = 864e5, dayOf = iso => new Date(iso + 'T12:00:00'), mday = t => t.toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
  const weekOf = iso => { const t = dayOf(iso); return new Date(t.getTime() - ((t.getDay() + 6) % 7) * DAYMS); };
  const NOW = '2026-12-21', H_WEEKS = 3, SPANS = {1: 'Last month', 3: 'Last 3 months'};
  function historyTab(d) {
    const {E, cls, admin: latest} = d;
    const since = dayOf(NOW); since.setMonth(since.getMonth() - V.hspan);
    const all = allAdmins(E, cls).filter(a => !a.form.scheduled && dayOf(a.form.iso) >= since).map(a => ({a, s: E.stats(a.students, a.form)})).filter(x => x.s.submitted).sort((x, y) => y.a.form.iso.localeCompare(x.a.form.iso));
    const need = all.filter(x => x.s.pending), term = V.hterm.trim().toLowerCase();
    const list = (V.ht === 'score' ? need : all).filter(x => !term || x.a.form.title.toLowerCase().includes(term));
    const cur = all.find(x => x.a.id === V.hsel) || all.find(x => x.a.id === latest.id) || all[0];
    const weeks = []; list.forEach(x => { const w = weekOf(x.a.form.iso), k = w.getTime(); let g = weeks.find(y => y.k === k); if (!g) weeks.push(g = {k, w, items: []}); g.items.push(x); });
    const shown = V.hall || term || V.ht === 'score' ? weeks : weeks.slice(0, H_WEEKS), last = weekOf(NOW).getTime() - 7 * DAYMS;
    const wk = g => { const end = new Date(g.k + 4 * DAYMS), range = `${mday(g.w)} – ${end.getMonth() === g.w.getMonth() ? end.getDate() : mday(end)}`; return meta([Math.abs(g.k - last) < DAYMS ? 'Last week' : '', range]); };
    const pctOf = (a, s) => s.scored ? Math.round(100 * s.avg / a.form.max) + '%' : '–';
    const row = ({a, s}) => { const on = a === cur.a, t = dayOf(a.form.iso); return `<li><button type="button" class="rx4-hrow${on ? ' is-on' : ''}" data-rx-hsel="${esc(a.id)}" aria-pressed="${on}"><span class="text-body-small font-semibold">${t.toLocaleDateString('en-US', {weekday: 'short'})} ${t.getDate()}</span><span class="text-body-small font-semibold">${esc(a.form.title)}</span><span class="text-body-small text-muted-foreground"><span class="sr-only">Submitted </span>${s.submitted}/${s.assigned}</span><span class="text-body-small font-semibold"><span class="sr-only">Average </span>${pctOf(a, s)}</span><span>${s.pending ? `<span class="badge badge-warning">${s.pending} to score</span>` : '<span class="badge badge-secondary">Scored</span>'}</span></button></li>`; };
    const spans = `<div class="dropdown"><button type="button" class="btn btn-pill btn-outline" aria-haspopup="menu" aria-expanded="false">${SPANS[V.hspan]}${svg(IC.chev)}</button><div class="menu" role="menu" hidden>${Object.entries(SPANS).map(([k, t]) => `<button type="button" class="menu-item" role="menuitemradio" aria-checked="${+k === V.hspan}" data-rx-hspan="${k}">${t}</button>`).join('')}</div></div>`;
    let preview = '';
    if (cur) {
      const {a, s} = cur, peak = Math.max(1, ...s.dist);
      preview = `<section class="card rx4-hprev" aria-labelledby="rx4-h-title"><div class="card-content">
        <div><p class="text-body-small font-semibold">${dayOf(a.form.iso).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'})}</p><h2 class="text-heading font-semibold" id="rx4-h-title">${esc(a.form.title)}</h2><p class="text-body-small text-muted-foreground">${meta([a.version, `${a.form.qs.length} items`, pts(a.form.max)])}</p></div>
        <p class="rx4-big"><strong class="text-heading font-semibold">${pctOf(a, s)}</strong> <span class="text-body-small text-muted-foreground">of points, ${s.scored} scored</span></p>
        <dl class="rx4-boxes"><div><dt class="text-body-small text-muted-foreground">Submitted</dt><dd class="text-body-base font-semibold">${s.submitted} of ${s.assigned}</dd></div><div><dt class="text-body-small text-muted-foreground">Median</dt><dd class="text-body-base font-semibold">${s.median ?? '–'} of ${a.form.max}</dd></div></dl>
        <div><h3 class="text-body-base font-semibold">Points earned</h3><p class="text-body-small text-muted-foreground">Learners at each score</p></div>
        <div class="rx4-dist" role="img" aria-label="${esc(s.dist.map((n, v) => `${n} learners earned ${pts(v)}`).join(', '))}">${s.dist.map((n, v) => `<span class="rx4-dcol"><span class="chart-bar chart-bar-current" style="--h:${100 * n / peak}"></span><span class="text-body-small text-muted-foreground">${v}</span></span>`).join('')}</div>
        ${s.pending ? `<p class="text-body-small rx4-warnbox">${s.pending} written ${s.pending === 1 ? 'answer' : 'answers'} still ${s.pending === 1 ? 'needs' : 'need'} scoring.</p>` : ''}
        <div class="rx4-hacts"><button type="button" class="btn btn-lg" data-rx-pickform="${esc(a.form.id)}">Open results</button>${s.pending ? `<button type="button" class="btn btn-link text-body-small font-semibold rx4-link" data-rx-scoreform="${esc(a.form.id)}">Score ${s.pending} ${s.pending === 1 ? 'response' : 'responses'}</button>` : ''}</div>
      </div></section>`;
    }
    return `<div class="rx4-hsplit"><section class="card rx4-hlist" aria-label="Assessments"><div class="card-content">
      <div class="rx4-htools"><div class="rx-pills">${spans}<div class="rx-pills" role="group" aria-label="Filter assessments">${pill('data-rx-ht="all"', V.ht === 'all', 'All', all.length)}${pill('data-rx-ht="score"', V.ht === 'score', 'Needs scoring', need.length)}</div></div>${searchBox('rx-hterm', 'Search assessments', V.hterm)}</div>
      <div class="rx4-hhead text-body-small text-muted-foreground" aria-hidden="true"><span>Date</span><span>Assessment</span><span>Submitted</span><span>Avg</span><span>Status</span></div>
      ${shown.map(g => `<div class="rx4-week"><div class="rx4-weekhead text-body-small text-muted-foreground"><h2 class="text-body-small font-semibold">${wk(g)}</h2><span>${g.items.length}<span class="sr-only"> assessments</span></span></div><ul class="rx4-hrows" role="list">${g.items.map(row).join('')}</ul></div>`).join('') || '<p class="text-body-base text-muted-foreground">No assessments match.</p>'}
      ${weeks.length > H_WEEKS && !term && V.ht !== 'score' ? `<button type="button" class="btn btn-ghost rx4-more" data-rx-act="hall" aria-expanded="${!!V.hall}">${V.hall ? 'Show recent weeks only' : 'Show earlier weeks'}${svg(V.hall ? '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>' : '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>')}</button>` : ''}
    </div></section>${preview}</div>
    <p class="text-body-small text-muted-foreground rx4-info"><span class="icon-chip rx4-chip" aria-hidden="true">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>')}</span>Each assessment is shown on its own. Scores are not combined or compared across assessments.</p>`;
  }

  function draw() {
    const d = data(), {E, cls, form, st, admin} = d;
    if (V.page) {
      const page = {learner: learnerPage, score: scorePage, plan: planPage}[V.page];
      root.innerHTML = `<div class="rx-body rx2-page rx2-page-${V.page}">${page(d)}</div>`;
      return;
    }
    // 22 Dec (designer): the class selector is the one from the new-user Overview (class-picker.js), and the assessment selector matches it when closed.
    const classBtn = window.capClassPicker.button({cls, subject: form.subject});
    const forms = E.adminsFor(E.MY_SCHOOL, cls).filter(a => !a.form.scheduled && E.stats(a.students, a.form).submitted);
    // 20 Dec (designer): the chosen assessment reads on one line, its title only.
    const picker = `<div class="dropdown dropdown-end rx2-asm-wrap"><button type="button" class="btn btn-ghost ovg-switch" aria-haspopup="menu" aria-expanded="false" aria-label="Assessment: ${esc(form.title)}"><span class="rx2-asm-title">${esc(form.title)}</span>${svg(IC.chev)}</button>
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
    const pick = rows.filter(s => done(s) && (k === 'opt' ? s.resp[qi].opt === +v : k === 'pts' ? s.resp[qi].score === +v : !['correct', 'pending'].includes(cellState(s.resp[qi], q))));
    return {pick, label: k === 'opt' ? `Chose ${q.options[+v].t} on Q${qi + 1}` : k === 'pts' ? `${pts(+v)} on Q${qi + 1}` : `Did not get Q${qi + 1} fully correct`};
  }
  function ownGroup(g) { V.gextra = g; V.gsel = 'mine'; V.gdis.delete('mine'); V.gout.mine = new Set(); go('plan'); }
  function onClick(e) {
    const d = () => data();
    const t = e.target.closest('[data-rx-tab]'); if (t) { V.page = null; V.sopen = null; openTab(t.dataset.rxTab); return; }
    const pk = e.target.closest('[data-rx-pick]'); if (pk) { const i = +pk.dataset.rxPick; V.lsel.has(i) ? V.lsel.delete(i) : V.lsel.add(i); if (!V.lsel.size) V.lonly = false; redraw(); return; }
    const set = (attr, key, num) => { const el = e.target.closest('[' + attr + ']'); if (!el) return false; const v = el.getAttribute(attr); V[key] = num ? +v : v; redraw(); return true; };
    const so = e.target.closest('[data-rx-sopen]'); if (so) { V.sopen = so.dataset.rxSopen; redraw(); sheetFocus(); return; }
    if (set('data-rx-lf', 'lf') || set('data-rx-ht', 'ht') || set('data-rx-hspan', 'hspan', 1) || set('data-rx-hsel', 'hsel') || set('data-rx-l2', 'lsort2')) return;
    const qf = e.target.closest('[data-rx-qf]'); if (qf) { V.qf = +qf.dataset.rxQf; redraw(); root.querySelector(`[data-rx-qf="${V.qf}"]`)?.focus({preventScroll: true}); if (innerWidth <= 1100) root.querySelector('.rx4-qdetail')?.scrollIntoView({block: 'start'}); return; }
    const gop = e.target.closest('[data-rx-groupopt]'); if (gop) { const [qi, oi] = gop.dataset.rxGroupopt.split(':').map(Number), {form, qs} = d(), t = form.qs[qi].options[oi].t; ownGroup({title: `Chose ${t}`, from: `From Q${qi + 1}, answer ${'ABCDE'[oi]}`, text: `These learners chose ${t} on Q${qi + 1}. Check their work, then add or remove learners.`, qi, ids: qs[qi].options[oi].map(s => s.idx), why: () => `Chose ${'ABCDE'[oi]} on Q${qi + 1}`}); return; }
    const scf = e.target.closest('[data-rx-scoreform]'); if (scf) { V.pick = scf.dataset.rxScoreform; V.si = 0; V.pts = null; go('score'); return; }
    const si = e.target.closest('[data-rx-si]'); if (si) { V.si = +si.dataset.rxSi; V.pts = null; redraw(); return; }
    const lq = e.target.closest('[data-rx-lq]'); if (lq) { const i = +lq.dataset.rxLq; V.lq = V.lq === i ? -1 : i; redraw(); return; }
    const fbc = e.target.closest('[data-rx-fbchip]'); if (fbc) { const ta = root.querySelector('[data-rx-fb]'); if (ta) { const k = ta.dataset.rxFb, t = fbc.dataset.rxFbchip; V.fb[k] = (V.fb[k] ? V.fb[k].replace(/\s*$/, ' ') : '') + t + '.'; redraw(); } return; }
    const ptsEl = e.target.closest('[data-rx-pts]'); if (ptsEl && ptsEl.matches('input')) { V.pts = +ptsEl.dataset.rxPts; redraw(); return; }
    const lr = e.target.closest('[data-rx-learner]'); if (lr) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); V.lfocus = +lr.dataset.rxLearner; V.lq = null; V.lsort2 = 'all'; go('learner'); return; }
    const ce = e.target.closest('[data-rx-cell]'); if (ce) { const [s, q] = ce.dataset.rxCell.split(':').map(Number); V.lfocus = s; V.lq = q; V.lsort2 = 'all'; go('learner'); return; }
    const stp = e.target.closest('[data-rx-step]'); if (stp) { const {rows} = d(), sorted = [...rows].sort((a, b) => a.name.localeCompare(b.name)), i = sorted.findIndex(s => s.idx === V.lfocus); const n = sorted[Math.max(0, Math.min(sorted.length - 1, (i < 0 ? 0 : i) + +stp.dataset.rxStep))]; V.lfocus = n.idx; V.lq = null; redraw(); return; }
    const sq = e.target.closest('[data-rx-selq]'); if (sq) { const [qi, ...how] = sq.dataset.rxSelq.split(':'); const {pick, label} = selectBy(d(), +qi, how.join(':')); V.lsel = new Set(pick.map(s => s.idx)); V.lonly = true; V.lwhy = label; V.sopen = null; V.lf = 'all'; V.qf = +qi; V.page = null; openTab('learners'); return; }
    const pl = e.target.closest('[data-rx-plan]'); if (pl) { V.gsel = pl.dataset.rxPlan; V.gall = false; if (V.page === 'plan') redraw(); else go('plan'); return; }
    const go2 = e.target.closest('[data-rx-gout]'); if (go2) { const G = groupsFor(d()), g = G.find(x => x.id === V.gsel) || G[0]; (V.gout[g.id] ||= new Set()).add(+go2.dataset.rxGout); redraw(); return; }
    const pf = e.target.closest('[data-rx-pickform]'); if (pf) { e.preventDefault(); V.pick = pf.dataset.rxPickform; V.qf = V.lfocus = null; V.hsel = null; V.sopen = null; V.lpick = false; V.page = null; V.lsel.clear(); V.lonly = false; openTab(tab === 'history' && pf.closest('.rx4-hprev') ? 'summary' : tab); return; }
    const mo = e.target.closest('[data-rx-month]'); if (mo) { sel = +mo.dataset.rxMonth; draw(); root.querySelector(`[data-rx-month="${sel}"]`)?.focus(); return; }
    const stu = e.target.closest('[data-rx-student]'); if (stu) { V.lfocus = +stu.dataset.rxStudent; V.lq = null; go('learner'); return; }
    const a = e.target.closest('[data-rx-act]'); if (!a) return;
    e.preventDefault();
    const k = a.dataset.rxAct;
    if (k === 'back') { const b = V.back; V.page = b && b.page && b.page !== V.page ? b.page : null; V.back = null; if (b && !V.page) tab = b.tab; draw(); scrollTo(0, 0); return; }
    if (k === 'all') { showAll = !showAll; draw(); root.querySelector('[data-rx-act="all"]')?.focus(); return; }
    if (k === 'lall' || k === 'qall' || k === 'gall' || k === 'hall') { V[k] = !V[k]; redraw(); return; }
    if (k === 'lsort') { V.lsort = {points: 'name', name: 'status', status: 'points'}[V.lsort]; redraw(); return; }
    if (k === 'ssort') { V.ssort = V.ssort === 'items' ? 'code' : 'items'; redraw(); return; }
    if (k === 'pick') { V.lpick = true; V.lf = 'all'; V.lonly = false; V.page = null; openTab('learners'); return; }
    if (k === 'clear') { V.lsel.clear(); V.lonly = V.lpick = false; redraw(); return; }
    if (k === 'compare') { V.lonly = !V.lonly; redraw(); return; }
    if (k === 'sheetclose') { closeSheet(); return; }
    if (k === 'hide') { V.hide = !V.hide; redraw(); return; }
    if (k === 'save-score') { saveScore(d()); redraw(); return; }
    if (k === 'group-sel' || k === 'group-one') {
      const ids = k === 'group-one' ? [V.lfocus] : [...V.lsel], {form} = d();
      ownGroup({title: 'Your group', from: `${ids.length} learner${ids.length === 1 ? '' : 's'} you picked`, text: 'A group you made from the Learners tab. Rename it, add or remove learners, then choose what to do next.', qi: V.qf ?? 0, ids, why: s => { const wrong = s.resp.map((r, i) => cellState(r, form.qs[i]) === 'wrong' ? 'Q' + (i + 1) : '').filter(Boolean); return wrong.length ? `Incorrect on ${wrong.join(', ')}` : 'Added by you'; }}); return;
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
  function closeSheet() { const back = V.sopen ? `button[data-rx-sopen="${V.sopen}"]` : ''; V.sopen = null; redraw(); if (back) root.querySelector(back)?.focus(); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && V.sopen && root?.querySelector('.rx2-sheet')) { e.preventDefault(); closeSheet(); } });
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
      const b = e.target.closest('[data-class-pick]'); if (!b || !window.capClassPicker) return;
      const d = data(), E = d.E, grade = c => Number((String(c).match(/\d+/) || [6])[0]);
      const classes = E.MY_CLASSES.map(c => ({grade: grade(c), subject: d.form.subject, cls: c, n: (E.adminsFor(E.MY_SCHOOL, c)[0]?.students || []).length || 24}));
      window.capClassPicker.toggle({classes, current: {cls: d.cls, subject: d.form.subject},
        onUse: c => { const url = new URL(location.href); url.searchParams.set('class', c.cls); url.searchParams.delete('form'); location.href = url; }}, b);
    });
    root.addEventListener('pointerover', e => { const mo = e.target.closest('[data-rx-month]'); if (mo && +mo.dataset.rxMonth !== sel) { sel = +mo.dataset.rxMonth; draw(); } });
    draw();
  }
  window.addEventListener('load', () => setTimeout(mount, 250));
})();
