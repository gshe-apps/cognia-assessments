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
    const admin = E.latestWithResults(cls) || E.adminsFor(E.MY_SCHOOL, cls)[0];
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
    tab = k; main.dataset.rxView = k;
    if (t[2]) { const {form} = data(); fire('pick-form:' + form.id); fire('tab:' + t[2]); if (then) fire(then); }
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

  function draw() {
    const d = data(), {E, cls, form, st} = d;
    const classOpts = E.MY_CLASSES.map(c => `<option value="${esc(c)}"${c === cls ? ' selected' : ''}>${esc(c)}, ${esc(form.subject)}</option>`).join('');
    root.innerHTML = `<div class="rx-head"><h1 class="text-heading font-semibold">Results</h1>
      ${st.pending ? `<button type="button" class="btn btn-tinted tint-orange" data-rx-act="score">${st.pending} need scoring${svg(I.arrow)}</button>` : ''}</div>
      <div class="rx-subhead"><div class="tabs-list tabs-list-segmented" role="tablist" aria-label="Results views">${TABS.map(([k, t]) => `<button type="button" class="tab" role="tab" data-rx-tab="${k}" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}">${t}</button>`).join('')}</div>
        <div class="rx-controls"><label class="sr-only" for="rx-class">Class</label><select class="select" id="rx-class" data-native>${classOpts}</select>
        <label class="sr-only" for="rx-range">Period</label><select class="select" id="rx-range" data-native><option>This school year</option><option>This term</option></select></div></div>
      ${tab === 'summary' ? `<div class="rx-body" role="tabpanel" aria-label="Summary">${summary(d)}</div>` : ''}`;
  }

  function onClick(e) {
    const t = e.target.closest('[data-rx-tab]'); if (t) { openTab(t.dataset.rxTab); return; }
    const mo = e.target.closest('[data-rx-month]'); if (mo) { sel = +mo.dataset.rxMonth; draw(); root.querySelector(`[data-rx-month="${sel}"]`)?.focus(); return; }
    const stu = e.target.closest('[data-rx-student]'); if (stu) { openTab('learners', 'student:' + stu.dataset.rxStudent); return; }
    const a = e.target.closest('[data-rx-act]'); if (!a) return;
    e.preventDefault();
    const k = a.dataset.rxAct;
    if (k === 'all') { showAll = !showAll; draw(); root.querySelector('[data-rx-act="all"]')?.focus(); return; }
    if (k === 'remind') { const {st} = data(); toast(`Reminder sent to ${st.ns + st.ip} learner${st.ns + st.ip === 1 ? '' : 's'}.`); return; }
    if (k === 'score') { openTab('learners', 'score-next'); return; }
    if (k.startsWith('q:')) { openTab('questions', 'q:' + k.slice(2)); return; }
    openTab(k);
  }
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
    if (params.has('score')) tab = 'learners';
    else if (params.has('question')) tab = 'questions';
    else { const p = TABS.find(x => x[2] === params.get('tab')); if (p && params.has('form')) tab = p[0]; }
    main.dataset.rxView = tab;
    root.addEventListener('click', onClick);
    root.addEventListener('change', e => {
      if (e.target.id !== 'rx-class') return;
      const url = new URL(location.href); url.searchParams.set('class', e.target.value); url.searchParams.delete('form'); location.href = url;
    });
    root.addEventListener('pointerover', e => { const mo = e.target.closest('[data-rx-month]'); if (mo && +mo.dataset.rxMonth !== sel) { sel = +mo.dataset.rxMonth; draw(); } });
    draw();
  }
  window.addEventListener('load', () => setTimeout(mount, 250));
})();
