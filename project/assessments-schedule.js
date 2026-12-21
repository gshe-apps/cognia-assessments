/* 15 Dec 2026: Assessments, week schedule. A 2:1 layout: the calendar (Week or Month) on the left and the selected
   day's sessions on the right. Status, class, subject and standard filters apply to both.
   Sessions come from the shared sample calendar (overview-calendar-data.js) and from assessments the educator assigned.
   Completed cards summarise observed results only: submitted, average and median points, and the raw-score
   distribution. No proficiency, mastery, growth or ranking. The saved and library detail views (?savedAssessment,
   ?assessment) are still drawn by assessment-catalogue.js. */
(() => {
 // Read before assessment-catalogue.js rewrites ?view= on DOMContentLoaded.
 const params = new URLSearchParams(location.search);
 document.addEventListener('DOMContentLoaded', () => {
 if (!location.pathname.endsWith('CAP-T03-Assessments.dc.html')) return;
 if (params.has('savedAssessment') || params.has('assessment')) return;
 const cal = window.capOverviewCalendar;
 if (!cal) return;
 setTimeout(mount, 0);

 function mount() {
  const page = document.querySelector('main>.page');
  if (!page) return;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f; } catch { return f; } };
  const P = {
   clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
   check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
   score:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
   users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
   arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
   arrowUpRight:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
   x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
   layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
   search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
   tick:'<path d="M20 6 9 17l-5-5"/>',
   dashed:'<circle cx="12" cy="12" r="10" stroke-dasharray="3 3"/>',
   back:'<path d="m15 18-6-6 6-6"/>',
   panel:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/>',
   file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
   calendarClock:'<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4M8 2v4M3 10h5"/><circle cx="16" cy="16" r="6"/><path d="M16 14v2l1 1"/>',
   left:'<path d="m15 18-6-6 6-6"/>', down:'<path d="m6 9 6 6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>',
   expand:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
   collapse:'<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
   calendar:'<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'
  };
  const icon = n => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const span = s => hm(s.start) + ' – ' + hm(s.end);
  const STATUS = {
   pending:{label:'Scheduled', badge:'badge-theme-light', swatch:'var(--accent-300)', icon:'calendar'},
   review:{label:'Needs scoring', badge:'badge-warning', swatch:'var(--warning)', icon:'score'},
   check:{label:'Completed', badge:'badge-success', swatch:'var(--success)', icon:'check'}
  };
  const forms = window.cogniaAssessmentForms || [];
  const subjectOf = e => {
   const s = e.subject || forms.find(f => f.title === e.title)?.subject || cal.subject;
   return /english|ela|language arts/i.test(s) ? 'English language arts' : s;
  };
  const standardsOf = e => [...new Set([e.standard, ...(e.questions || []).map(q => q.std || q.standard)].filter(Boolean))];
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  // 15 Dec: K-12 scale model (stakeholder rule). Every figure on this page is calculated from it.
  // An assessment holds 5 tests of 40 items; a grade has 11 classes (A to K) of 35 learners.
  const M = {classesPerGrade:11, learnersPerClass:35, testsPerAssessment:5, itemsPerTest:40};
  M.learnersPerGrade = M.classesPerGrade * M.learnersPerClass;           // 385
  M.itemsPerAssessment = M.testsPerAssessment * M.itemsPerTest;          // 200
  M.submissionsPerGrade = M.learnersPerGrade * M.testsPerAssessment;     // 1,925
  M.itemResponsesPerGrade = M.submissionsPerGrade * M.itemsPerTest;      // 77,000
  const LETTERS = 'ABCDEFGHIJK'.split('').slice(0, M.classesPerGrade);
  const num = n => Number(n).toLocaleString('en-US');
  // Sample week. cls null = the whole grade (one grouped event for its 11 classes). Figures are for the full scope.
  const W = [
   {id:'algebra-basics', title:'Algebra basics', subject:'Mathematics', grade:7, cls:'A', day:0, start:510, end:570, status:'check', standard:'7.EE.A.1',
    insight:{test:2, q:7, head:'combined unlike terms', why:'They wrote 3x + 2 as 5x.', options:[['Kept 3x + 2',23,'ok'],['Wrote 5x',10,'err'],['Other answers',2,'other']], tip:'Sort terms into like groups before simplifying. Check with a new expression.'}},
   {id:'main-idea', title:'Main idea', subject:'English language arts', grade:5, cls:null, day:0, start:600, end:660, status:'check', standard:'RI.5.2',
    insight:{test:3, q:9, head:'chose a detail as the main idea', why:'They picked the sentence about the storm instead of the point of the whole passage.', options:[['Main idea of the passage',251,'ok'],['A supporting detail',109,'err'],['Other answers',25,'other']], tip:'Ask learners to say what every paragraph has in common before they choose. Check with a new passage.'}},
   {id:'plant-life-cycles', title:'Plant life cycles', subject:'Science', grade:6, cls:'B', day:0, start:780, end:840, status:'check', standard:'MS-LS1-4',
    insight:{test:1, q:4, head:'put flowering before sprouting', why:'They ordered the stages as seed, flower, sprout, fruit.', options:[['Seed, sprout, flower, fruit',26,'ok'],['Flower before sprout',7,'err'],['Other answers',2,'other']], tip:'Ask learners to sequence photo cards of one plant. Check with a new plant.'}},
   {id:'geometry', title:'Geometry', subject:'Mathematics', grade:6, cls:null, day:1, start:540, end:600, status:'check', standard:'6.G.A.1',
    insight:{test:5, q:18, head:'used the slant side as the height', why:'They measured the slanted side of the triangle instead of the perpendicular height.', options:[['Used the perpendicular height',262,'ok'],['Used the slant side',104,'err'],['Other answers',19,'other']], tip:'Ask learners to draw the height as a dashed line at a right angle first. Check with a new triangle.'}},
   {id:'writing-a-claim', title:'Writing a claim', subject:'English language arts', grade:7, cls:'C', day:1, start:720, end:780, status:'review', standard:'W.7.1',
    scoring:{missing:4, byTest:[['03','Supporting a claim',9],['05','Counterclaims',6]]}},
   {id:'unit-4-assessment', title:'Unit 4: Coordinates', subject:'Mathematics', grade:7, cls:null, day:2, start:510, end:570, status:'check', standard:'6.NS.C.8',
    insight:{test:4, q:12, head:'reversed x and y', why:'They plotted (5, 3) instead of (3, 5).', options:[['Correct point (3, 5)',274,'ok'],['Reversed coordinates (5, 3)',96,'err'],['Other answers',15,'other']], tip:'Ask learners to trace the horizontal distance first, then the vertical distance. Check with a new point.'}},
   {id:'fractions-check', title:'Fractions check', subject:'Mathematics', grade:5, cls:null, day:2, start:600, end:660, status:'review', standard:'5.NF.A.1',
    scoring:{missing:23, byTest:[['05','Adding fractions',42],['04','Comparing fractions',23],['02','Equivalent fractions',8]]}},
   {id:'graphing-practice', title:'Graphing practice', subject:'Mathematics', grade:6, cls:null, day:2, start:780, end:825, status:'pending', standard:'6.SP.B.4',
    testNames:['Reading graphs','Plotting points','Line graphs','Bar graphs','Interpreting data']},
   {id:'data-and-graphs', title:'Data & graphs', subject:'Mathematics', grade:6, cls:'K', day:3, start:570, end:630, status:'pending', standard:'6.SP.B.5'},
   {id:'unit-rates', title:'Unit rates', subject:'Mathematics', grade:7, cls:null, day:3, start:750, end:810, status:'pending', standard:'7.RP.A.1'},
   {id:'ratio-reasoning', title:'Ratio reasoning', subject:'Mathematics', grade:6, cls:'F', day:4, start:480, end:540, status:'pending', standard:'6.RP.A.3'},
   {id:'measurement', title:'Measurement', subject:'Mathematics', grade:5, cls:'D', day:4, start:630, end:690, status:'pending', standard:'5.MD.A.1'},
   {id:'text-structure', title:'Text structure', subject:'English language arts', grade:7, cls:'B', day:4, start:810, end:870, status:'pending', standard:'RI.7.5'}
  ];
  const sessions = W.map(w => {
   const d = new Date(cal.weekStart.getFullYear(), cal.weekStart.getMonth(), cal.weekStart.getDate() + w.day);
   const s = {...w, date:d, standards:[w.standard], tests:M.testsPerAssessment, classLabel:w.cls ? 'Grade ' + w.grade + w.cls : 'Grade ' + w.grade};
   s.href = w.status === 'check' ? 'CAP-T13-Results.dc.html?assessment=' + encodeURIComponent(w.id)
    : w.status === 'review' ? 'CAP-T14-ScoringQueue.dc.html'
    : 'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=' + encodeURIComponent(w.id);
   return s;
  });
  for (const entry of read('cogniaAssessmentArchiveV1', [])) {
   if (entry?.status !== 'assigned' || !entry.model?.tests?.length) continue;
   const opens = new Date(entry.delivery?.sessions?.[0]?.opens);
   if (Number.isNaN(opens.getTime())) continue;
   const t0 = entry.model.tests[0];
   const start = Math.min(Math.max(opens.getHours() * 60 + opens.getMinutes(), 8 * 60), 15 * 60);
   sessions.push({id:entry.id, title:entry.title || entry.model.title, status:'pending', date:new Date(opens.getFullYear(), opens.getMonth(), opens.getDate()),
    start, end:start + 45, classLabel:entry.classLabel || entry.delivery?.className || 'Your class',
    subject:/english|ela|language arts/i.test(t0.subject || '') ? 'English language arts' : (t0.subject || cal.subject),
    standards:[...new Set(entry.model.tests.flatMap(t => [t.standard, ...(t.questions || t.items || []).map(q => q.std || q.standard)]).filter(Boolean))],
    entry, tests:entry.model.tests.length, single:true, grade:Number(((entry.classLabel || entry.delivery?.className || '').match(/(\d+)/) || [])[1]) || 0, cls:(((entry.classLabel || entry.delivery?.className || '').match(/\d+([A-K])\b/) || [])[1]) || null,
    href:'CAP-T03-Assessments.dc.html?savedAssessment=' + encodeURIComponent(entry.id)});
  }

  // Largest-remainder rounding, so scaled parts still add up to the scaled whole.
  const share = (parts, total, k, n) => {
   const raw = parts.map(p => p * k / n), base = raw.map(Math.floor);
   let rest = Math.round(total * k / n) - base.reduce((a, b) => a + b, 0);
   raw.map((r, i) => [r - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { base[i]++; rest--; } });
   return base;
  };
  // Classes of a session that the class filter keeps (all of them when no class is picked).
  function scopeOf(s) {
   if (s.single) return {classes:(!filters.cls.length || filters.cls.includes(s.classLabel)) ? 1 : 0, label:s.classLabel, letters:s.cls ? [s.cls] : [], full:1};
   const all = s.cls ? [s.cls] : LETTERS;
   const picked = filters.cls.length ? all.filter(l => filters.cls.includes('Grade ' + s.grade + l)) : all;
   const classes = picked.length;
   return {classes, letters:picked, full:all.length, label:classes === 1 ? 'Grade ' + s.grade + picked[0] : 'Grade ' + s.grade};
  }
  function figures(s) {
   const sc = scopeOf(s), learners = s.single ? (s.entry?.delivery?.recipients?.length || M.learnersPerClass) : sc.classes * M.learnersPerClass;
   const f = {classes:sc.classes, letters:sc.letters, label:sc.label, learners, tests:s.tests || M.testsPerAssessment, itemsPerTest:M.itemsPerTest};
   f.items = f.tests * f.itemsPerTest; f.expected = learners * f.tests;
   const n = sc.full || 1, k = sc.classes;
   if (s.insight) {
    const counts = share(s.insight.options.map(o => o[1]), s.insight.options.reduce((a, o) => a + o[1], 0), k, n);
    f.options = s.insight.options.map((o, i) => ({label:o[0], count:counts[i], tone:o[2]}));
    f.wrong = f.options.find(o => o.tone === 'err')?.count || 0;
    f.scored = f.expected;
   }
   if (s.scoring) {
    const left = share(s.scoring.byTest.map(t => t[2]), s.scoring.byTest.reduce((a, t) => a + t[2], 0), k, n);
    f.byTest = s.scoring.byTest.map((t, i) => ({no:t[0], name:t[1], left:left[i]})).filter(t => t.left > 0).sort((a, b) => b.left - a.left);
    f.missing = share([s.scoring.missing], s.scoring.missing, k, n)[0];
    f.received = f.expected - f.missing;
    f.left = f.byTest.reduce((a, t) => a + t.left, 0);
    f.scored = f.received - f.left;
   }
   return f;
  }
  const classMeta = f => `<span>${esc(f.label)}</span>${f.classes > 1 ? `<span>${f.classes} classes</span>` : ''}`;

  // State
  const today = cal.today;
  const nowMinute = 9 * 60 + 8; // Prototype clock for the sample day.
  const viewParam = params.get('view');
  let status = viewParam === 'completed' ? 'check' : viewParam === 'scoring' ? 'review' : viewParam === 'scheduled' ? 'pending' : 'all';
  let view = 'week', expanded = false, focusId = '';
  let weekStart = cal.weekStart, month = new Date(today.getFullYear(), today.getMonth(), 1), selected = today;
  const filters = {cls:[], subject:'', standard:''};
  const uniq = list => [...new Set(list)].sort((a, b) => a.localeCompare(b, undefined, {numeric:true}));
  const subjects = uniq(sessions.map(s => s.subject)), standards = uniq(sessions.flatMap(s => s.standards));
  const visible = () => sessions.filter(s => (status === 'all' || s.status === status) && (!filters.cls.length || scopeOf(s).classes > 0)
   && (!filters.subject || s.subject === filters.subject) && (!filters.standard || s.standards.includes(filters.standard)));
  const on = (list, d) => list.filter(s => sameDay(s.date, d)).sort((a, b) => a.start - b.start);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const monthName = new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric'});
  const dayShort = new Intl.DateTimeFormat('en-US', {weekday:'short'});
  const shortDay = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric'});
  const dayLong = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'short', day:'numeric'});
  const fullDate = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'long', day:'numeric', year:'numeric'});

  const select = (key, label, all, options) => `<span class="select-wrap"><select class="select" data-filter="${key}" aria-label="${label}"><option value="">${all}</option>${options.map(o => `<option>${esc(o)}</option>`).join('')}</select></span>`;
  // 15 Dec: the class filter is a searchable multi-select (designer reference). Grade tabs only navigate;
  // picks are kept across grades and apply together.
  const pickerGrades = [4, 5, 6, 7];
  let pickGrade = 5;
  const classWord = n => n + (n === 1 ? ' class' : ' classes');
  const classPicker = () => `<div class="popover-wrap popover-end as-class-pick" data-class-pick><button type="button" class="btn btn-ghost btn-lg ov-class-trigger as-cp-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="as-class-pop"><span data-class-pick-label>All classes</span>${icon('down')}</button><div class="popover ov-class-pop" id="as-class-pop" role="dialog" aria-label="Filter by class" hidden><div class="tabs-list ov-grade-tabs" role="group" aria-label="Grade">${pickerGrades.map(g => `<button type="button" class="tab" data-cp-grade="${g}" aria-pressed="${g === pickGrade}">Grade ${g}</button>`).join('')}</div><div class="ov-class-grid" role="group" data-cp-grid></div></div></div>`;
  function drawPicker() {
   const list = LETTERS.map(l => pickGrade + l);
   $('[data-cp-grid]').setAttribute('aria-label', 'Classes in Grade ' + pickGrade);
   $('[data-cp-grid]').innerHTML = list.map(c => { const on = filters.cls.includes('Grade ' + c); return `<button type="button" class="btn ov-class-tile text-body-base font-semibold" data-cp-class="Grade ${c}" aria-label="Grade ${c}" aria-pressed="${on}">${icon('tick')}${c}</button>`; }).join('');
   page.querySelectorAll('[data-cp-grade]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.cpGrade) === pickGrade)));
  }
  function pickerLabel() { $('[data-class-pick-label]').textContent = !filters.cls.length ? 'All classes' : filters.cls.length === 1 ? filters.cls[0] : classWord(filters.cls.length); }
  const u = new URL(location.href); if (u.searchParams.has('view')) { u.searchParams.delete('view'); history.replaceState(history.state, '', u); }
  page.className = 'page assessments-workspace as-schedule';
  page.innerHTML = `
   <header class="assessments-page-heading">
    <h1 class="text-heading font-semibold">Assign &amp; Schedule</h1>
    <div data-assessment-create-menu></div>
   </header>
   <div class="as-toolbar">
    <div class="tabs-list assessment-source-switcher as-status" role="tablist" aria-label="Status">
     ${[['all','All',''],['pending','Scheduled','var(--accent-300)'],['review','Needs scoring','var(--warning)'],['check','Completed','var(--success)']].map(([k, l, sw]) => `<button type="button" class="tab" role="tab" data-status="${k}" aria-selected="false">${sw ? `<span class="chart-swatch" style="--swatch: ${sw}" aria-hidden="true"></span>` : ''}${l}</button>`).join('')}
    </div>
    <div class="as-filters" role="group" aria-label="Filter assessments">
     ${classPicker()}${select('subject', 'Subject', 'All subjects', subjects)}${select('standard', 'Standard', 'All standards', standards)}
    </div>
   </div>
   <div class="as-layout">
    <section class="as-calendar" aria-label="Assessment calendar">
     <div class="card-content as-calendar-content">
      <div class="as-cal-toolbar">
       <div class="as-cal-nav">
        <button type="button" class="btn btn-ghost btn-icon card as-navbtn" data-step="-1" aria-label="Previous week">${icon('left')}</button>
        <h2 class="text-body-small font-semibold" data-cal-title aria-live="polite"></h2>
        <span class="select-wrap as-month-pick" data-month-pick hidden><select class="select" data-month aria-label="Month"></select></span>
        <button type="button" class="btn btn-ghost btn-icon card as-navbtn" data-step="1" aria-label="Next week">${icon('right')}</button>
       </div>
       <div class="as-cal-nav">
        <div class="tabs-list assessment-source-switcher od-cal-view" role="tablist" aria-label="Calendar view">
         <button type="button" class="tab" role="tab" data-view="week" aria-selected="true">Week</button>
         <button type="button" class="tab" role="tab" data-view="month" aria-selected="false">Month</button>
        </div>
       </div>
      </div>
      <div class="od-week-viewport as-cal-body" data-cal-body></div>
     </div>
    </section>
    <section class="as-day" aria-label="Sessions on the selected day" data-day-panel>
     <div class="as-day-list" data-day-list></div>
    </section>
   </div>
   <div class="as-footnote text-body-small text-muted-foreground"><span>Illustrative schedule</span><span>Local time, 24-hour clock</span></div>`;
  const $ = s => page.querySelector(s);

  // Create assessment keeps the shared create flow; on this page it is the primary action.
  window.capMountAssessmentCreateMenu?.(page);
  const create = page.querySelector('#create-assessment-trigger');
  if (create) create.className = 'btn btn-ghost btn-lg';

  function weekRange(d) {
   const e = addDays(d, 4);
   return shortDay.format(d) + ' – ' + shortDay.format(e) + ', ' + e.getFullYear();
  }
  // Week events show two learner portraits and the rest as a count, as in the designer's reference.
  const cls = s => String(s.classLabel || '').replace(/^Grade\s+/i, '');
  const evBody = s => { const f = figures(s); return `<span class="as-event-foot"><span class="text-body-small text-muted-foreground">${esc(f.label)}</span>${faces(f.learners, 1, true)}</span>`; };
  const h12 = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
  const faces = (n, k = 2, bubble = false) => n ? `<span class="asf-faces" aria-hidden="true">${[0, 1, 2].slice(0, Math.min(k, n)).map(i => `<span class="avatar avatar-sm asf-face"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${(i * 3) % 5};--portrait-row:${i % 2}"></span>`).join('')}${n > k ? (bubble ? `<span class="avatar avatar-sm card asf-count text-body-small font-semibold">+${n - k}</span>` : `<span class="text-body-small font-semibold">+${n - k}</span>`) : ''}</span>` : '';
  function weekGrid(list) {
   const first = 8, last = 16, hours = Array.from({length:last - first}, (_, i) => first + i);
   const pct = m => (m - first * 60) / ((last - first) * 60) * 100;
   const dates = Array.from({length:5}, (_, i) => addDays(weekStart, i));
   const showMarker = dates.some(d => sameDay(d, today));
   return `<div class="od-timetable as-timetable">
    <div class="od-timetable-head"><span class="as-time-label" aria-hidden="true"></span>
     ${dates.map(d => `<button type="button" class="${sameDay(d, selected) && !sameDay(d, today) ? 'card card-selected ' : ''}od-timetable-date as-date" data-day="${+d}" ${sameDay(d, today) ? 'aria-current="date"' : ''} aria-pressed="${sameDay(d, selected)}" aria-label="${esc(fullDate.format(d))}, ${plural(on(list, d).length, 'session')}"><span class="text-body-small font-semibold">${dayShort.format(d)} ${d.getDate()}</span></button>`).join('')}
    </div>
    <div class="od-timetable-body" style="--od-marker-position: ${pct(nowMinute)}%; --od-hour-count: ${hours.length}">
     <div class="od-timetable-hours" aria-hidden="true">${hours.map(h => `<div class="od-timetable-hour text-body-small"><span>${h12(h)}</span></div>`).join('')}</div>
     ${showMarker ? `<div class="od-timetable-marker" aria-hidden="true"><span class="text-body-small">${hm(nowMinute).replace(/^0/, '')}</span></div>` : ''}
     ${dates.map((d, i) => `<section class="od-timetable-day" style="grid-column: ${i + 2}" aria-label="${esc(fullDate.format(d))}" ${showMarker && sameDay(d, today) ? 'data-today' : ''}>
      <div class="od-timetable-slots" aria-hidden="true">${'<span class="od-timetable-slot"></span>'.repeat(hours.length)}</div>
      ${on(list, d).map(s => `<button type="button" class="od-timed-event od-ev-card as-event" data-status="${s.status}" data-session="${esc(s.id)}" style="--od-event-start: ${pct(s.start)}%; --od-event-duration: ${pct(s.end) - pct(s.start)}%" aria-label="${esc([s.title, figures(s).label, figures(s).classes > 1 ? figures(s).classes + ' classes' : '', span(s), STATUS[s.status].label].filter(Boolean).join(', '))}">
       <span class="text-body-small font-semibold od-ev-title"><span>${esc(s.title)}</span></span>
       ${s.end - s.start > 30 ? evBody(s) : ''}
      </button>`).join('')}
     </section>`).join('')}
    </div>
   </div>`;
  }

  const chip = s => `<button type="button" class="od-month-event od-ev-card as-month-event" data-status="${s.status}" data-session="${esc(s.id)}" aria-label="${esc([s.title, figures(s).label, figures(s).classes > 1 ? figures(s).classes + ' classes' : '', span(s), STATUS[s.status].label].filter(Boolean).join(', '))}"><span class="text-body-small font-semibold od-month-event-title">${esc(s.title)}</span>${evBody(s)}</button>`;
  function monthGrid(list) {
   const start = new Date(month.getFullYear(), month.getMonth(), 1), end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
   const wd = (start.getDay() + 6) % 7;
   const gridStart = addDays(start, wd >= 5 ? 7 - wd : -wd);
   const rows = Math.ceil((Math.round((end - gridStart) / 864e5) + 1) / 7);
   const cells = Array.from({length:rows * 5}, (_, i) => addDays(gridStart, Math.floor(i / 5) * 7 + i % 5));
   return `<div class="od-month-grid od-mgrid as-month">
    ${cells.slice(0, 5).map(d => `<div class="od-month-weekday text-body-small font-semibold as-weekday" aria-hidden="true">${dayShort.format(d)}</div>`).join('')}
    ${cells.map(d => {
     const inMonth = d.getMonth() === start.getMonth(), items = inMonth ? on(list, d) : [];
     return `<section class="od-mcell${inMonth ? '' : ' od-month-outside'}${sameDay(d, today) ? ' is-today' : ''}" aria-label="${esc(fullDate.format(d))}${items.length ? ', ' + plural(items.length, 'session') : ''}">
      <div class="od-mcell-top"><button type="button" class="btn btn-ghost btn-sm od-mcell-date text-body-small font-semibold" data-day="${+d}" aria-pressed="${sameDay(d, selected)}" ${sameDay(d, today) ? 'aria-current="date"' : ''}>${inMonth ? d.getDate() : shortDay.format(d)}</button>${items.length > 1 ? `<div class="asf-more"><button type="button" class="btn btn-ghost btn-xs text-body-small font-semibold" aria-label="${items.length - 1} more on ${esc(fullDate.format(d))}">+${items.length - 1} more</button><div class="popover asf-pop" role="group" aria-label="More sessions on ${esc(fullDate.format(d))}">${items.slice(1).map(chip).join('')}</div></div>` : ''}</div>
      ${items.slice(0, 1).map(chip).join('')}
     </section>`;
    }).join('')}
   </div>`;
  }

  // 15 Dec: session cards follow the designer's reference: status, time, title, subject and class, one summary line.
  function card(s) {
   const st = STATUS[s.status], f = figures(s);
   const line = s.status === 'check' ? [icon('check'), `Results ready for ${num(f.learners)} learners`]
    : s.status === 'review' && f.byTest ? [icon('score'), `${num(f.left)} submissions left to score`]
    : [icon('users'), `${num(f.learners)} learners`];
   return `<a class="card-link card-link-raised asx-link" data-card="${esc(s.id)}" data-status="${s.status}" href="${esc(s.href)}" aria-label="${esc([s.title, s.subject, f.label, f.classes > 1 ? f.classes + ' classes' : '', span(s), st.label].filter(Boolean).join(', '))}">
    <div class="card asx-card"><div class="card-content asx-content">
     <div class="asx-row"><span class="asx-status text-body-small"><span class="chart-swatch" style="--swatch: ${st.swatch}" aria-hidden="true"></span>${st.label}</span><span class="text-body-small text-muted-foreground">${span(s)}</span></div>
     <div class="asx-head"><h3 class="text-heading font-semibold">${esc(s.title)}</h3><p class="asx-meta text-body-small text-muted-foreground"><span>${esc(s.subject)}</span><span>${esc(f.label)}</span></p></div>
     <div class="asx-row"><span class="asx-line text-body-small font-semibold">${line[0]}${line[1]}</span><span class="asx-arrow">${icon('arrowUpRight')}</span></div>
    </div></div>
   </a>`;
  }

  // 15 Dec: a session card opens a summary dialog (designer reference); the dialog's main action keeps the card's destination.
  // Scheduled sessions disclose detail on demand: the roster, the tests and every session date open inside the dialog.
  const monthShort = new Intl.DateTimeFormat('en-US', {month:'short'});
  const weekday = new Intl.DateTimeFormat('en-US', {weekday:'long'});
  const FIRST = ['Ava','Noah','Zoe','Liam','Mia','Ethan','Aria','Lucas','Maya','Leo','Isla','Owen','Nora','Eli','Ruby','Jack','Lena','Sam','Ivy','Theo','Emma','Ben','Lily','Max','Ella','Kai','Rosa','Finn','Zara','Omar','Hana','Ryan','Nia','Cole','Sara'];
  const LAST = ['Patel','Kim','Martin','Nguyen','Garcia','Okafor','Chen','Silva','Brown','Haddad','Novak'];
  const learnerName = (c, i) => FIRST[(i + c * 7) % FIRST.length] + ' ' + LAST[(c + i * 3) % LAST.length];
  function sessionDialog(s, sub) {
   const st = STATUS[s.status], f = figures(s);
   const when = s.status === 'pending' ? '' : `<span class="asm-meta-icon">${icon('calendar')}${shortDay.format(s.date)}</span><span class="asm-meta-icon">${icon('clock')}${span(s)}</span>`;
   const scheduleFoot = `<a class="btn btn-ghost btn-lg" href="CAP-T08-AudienceDelivery.dc.html">${icon('calendarClock')}Reschedule</a><a class="btn btn-lg" href="${esc(s.href)}">View session${icon('arrow')}</a>`;
   let body = '', foot = '';
   if (s.status === 'check' && f.options) {
    const toneVar = {ok:'var(--success)', err:'var(--warning)', other:'var(--border)'};
    body = `<div class="alert alert-success asm-panel"><div class="asm-copy"><p class="asx-meta text-body-base text-muted-foreground"><span>Test ${s.insight.test}</span><span>Question ${s.insight.q}</span></p><p class="text-heading font-semibold">${num(f.wrong)} of ${num(f.learners)} learners ${esc(s.insight.head)}</p><p class="text-body-base">${esc(s.insight.why)}</p></div></div>
     <section class="asm-section" aria-label="Responses to this question"><div class="asx-row"><h3 class="text-body-base font-semibold">Responses to this question</h3><span class="text-body-base text-muted-foreground">${num(f.learners)} learners</span></div>
      <div class="asm-stack" role="img" aria-label="${esc(f.options.map(o => o.label + ' ' + o.count).join(', '))}">${f.options.map(o => `<span class="chart-swatch" style="--swatch: ${toneVar[o.tone]}; --share: ${f.learners ? o.count / f.learners * 100 : 0}%"></span>`).join('')}</div>
      <ul class="asm-legend">${f.options.map(o => `<li class="text-body-base"><span class="chart-swatch asm-dot" style="--swatch: ${toneVar[o.tone]}" aria-hidden="true"></span><span>${esc(o.label)}</span><span class="font-semibold">${num(o.count)}</span></li>`).join('')}</ul>
      <p class="text-body-base text-muted-foreground">${esc(s.insight.tip)}</p></section>`;
    foot = `<span class="asm-foot-meta asm-ok text-body-base text-muted-foreground">${icon('check')}${num(f.scored)} tests scored</span><a class="btn btn-lg" href="${esc(s.href)}">Review results${icon('arrow')}</a>`;
   } else if (s.status === 'review' && f.byTest) {
    body = `<div class="alert alert-warning asm-panel"><div class="asm-score"><div class="asx-row"><p class="asx-figure"><span class="text-heading font-semibold">${num(f.left)}</span><span class="text-heading font-semibold">submissions left</span></p><span class="text-body-base text-muted-foreground">${num(f.scored)} of ${num(f.received)} scored</span></div>
      <div class="progress asx-bar asm-open-bar" role="img" aria-label="${num(f.scored)} of ${num(f.received)} received submissions scored"><span class="chart-swatch asm-bar" style="--swatch: var(--warning); --share: ${f.received ? f.scored / f.received * 100 : 0}%"></span></div>
      <p class="text-body-base text-muted-foreground">${num(f.received)} of ${num(f.expected)} test submissions received</p></div></div>
     ${f.byTest.length ? `<section class="asm-section" aria-label="Remaining by test"><div class="asx-row"><h3 class="text-body-base font-semibold">Remaining by test</h3><span class="text-body-base text-muted-foreground">${f.byTest.length} of ${f.tests} tests</span></div><div class="item-group item-group-divided">${f.byTest.map(t => `<a class="item asm-item" href="CAP-T14-ScoringQueue.dc.html?test=${encodeURIComponent(t.name)}"><span class="item-media item-media-icon asm-no text-body-base font-semibold">${t.no}</span><span class="item-content"><span class="text-body-base font-semibold">${esc(t.name)}</span></span><span class="item-actions text-body-base font-semibold">${num(t.left)} left${icon('right')}</span></a>`).join('')}</div></section>` : `<p class="text-body-base text-muted-foreground">Every received submission is scored.</p>`}`;
    foot = `${f.missing ? `<span class="asm-foot-meta asm-missing text-body-base text-muted-foreground">${icon('dashed')}${num(f.missing)} missing submissions</span>` : '<span></span>'}<a class="btn btn-lg" href="${esc(s.href)}">Continue scoring${icon('arrow')}</a>`;
   } else if (s.status === 'pending' && sub) {
    const back = `<button type="button" class="btn btn-ghost btn-sm asm-back" data-asm-back>${icon('back')}Back</button>`;
    if (sub === 'roster') {
     const letters = f.letters.length ? f.letters : ['A'];
     body = `${back}<label class="asm-search"><span class="sr-only">Find a learner</span>${icon('search')}<input class="input" type="search" placeholder="Find a learner" autocomplete="off" data-roster-search></label>
      <div class="asm-roster">${letters.map(l => { const c = LETTERS.indexOf(l); return `<details class="asm-class" data-roster-class${letters.length === 1 ? ' open' : ''}><summary class="text-body-base font-semibold"><span>Grade ${s.grade}${l}</span><span class="text-muted-foreground">${M.learnersPerClass} learners</span>${icon('down')}</summary><ul class="asm-names">${Array.from({length:M.learnersPerClass}, (_, i) => `<li class="text-body-base" data-name="${esc(learnerName(c, i).toLowerCase())}">${esc(learnerName(c, i))}</li>`).join('')}</ul></details>`; }).join('')}</div>
      <p class="text-body-base text-muted-foreground" data-roster-empty hidden>No learners match.</p>`;
    } else if (sub === 'tests') {
     const names = s.testNames || Array.from({length:f.tests}, (_, i) => s.title + ', test ' + (i + 1));
     body = `${back}<div class="item-group item-group-divided">${names.map((n, i) => `<div class="item asm-item"><span class="item-media item-media-icon asm-no text-body-base font-semibold">${String(i + 1).padStart(2, '0')}</span><span class="item-content"><span class="text-body-base font-semibold">${esc(n)}</span></span><span class="item-actions text-body-base text-muted-foreground">${M.itemsPerTest} items</span></div>`).join('')}</div>`;
    } else {
     body = `${back}<div class="item-group item-group-divided">${Array.from({length:M.testsPerAssessment}, (_, i) => { const d = addDays(s.date, i * 7); return `<div class="item asm-item"><span class="item-media item-media-icon icon-accent">${icon('calendar')}</span><span class="item-content"><span class="text-body-base font-semibold">Session ${i + 1} of ${M.testsPerAssessment}</span><span class="asx-meta text-body-base text-muted-foreground"><span>${esc(dayLong.format(d))}</span><span>${span(s)}</span></span></span>${i === 0 ? '<span class="item-actions"><span class="badge badge-theme-light">This session</span></span>' : ''}</div>`; }).join('')}</div>`;
    }
    foot = scheduleFoot;
   } else {
    body = `<div class="card card-themed asm-panel asm-when"><span class="card asm-date"><span class="text-body-small font-semibold">${monthShort.format(s.date).toUpperCase()}</span><span class="text-heading font-semibold">${s.date.getDate()}</span></span><div class="asm-copy"><p class="text-heading font-semibold">${span(s)}</p><p class="asx-meta text-body-base text-muted-foreground"><span>${weekday.format(s.date)}</span><span>${s.end - s.start} min</span><span>Local time</span></p></div></div>
     <div class="item-group item-group-divided">
      <button type="button" class="item asm-item asm-more" data-asm-sub="roster"><span class="item-media item-media-icon icon-accent">${icon('users')}</span><span class="item-content"><span class="text-body-base font-semibold">${num(f.learners)} learners</span><span class="asx-meta text-body-base text-muted-foreground">${f.classes > 1 ? `<span>${f.classes} classes</span><span>${M.learnersPerClass} learners per class</span>` : `<span>${esc(f.label)}</span>`}</span></span><span class="item-actions">${icon('right')}</span></button>
      <button type="button" class="item asm-item asm-more" data-asm-sub="tests"><span class="item-media item-media-icon icon-accent">${icon('layers')}</span><span class="item-content"><span class="text-body-base font-semibold">${f.tests} tests in this assessment</span><span class="asx-meta text-body-base text-muted-foreground"><span>${f.itemsPerTest} items per test</span><span>${num(f.items)} items in total</span></span></span><span class="item-actions">${icon('right')}</span></button>
      <button type="button" class="item asm-item asm-more" data-asm-sub="dates"><span class="item-media item-media-icon icon-accent">${icon('calendar')}</span><span class="item-content"><span class="text-body-base font-semibold">Session 1 of ${M.testsPerAssessment}</span><span class="text-body-base text-muted-foreground">View all dates and times</span></span><span class="item-actions">${icon('right')}</span></button>
     </div>`;
    foot = scheduleFoot;
   }
   let dlg = document.querySelector('[data-session-dialog]');
   if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'dialog asm-dialog'; dlg.dataset.sessionDialog = ''; dlg.setAttribute('aria-labelledby', 'asm-title');
    dlg.addEventListener('click', e => {
     if (e.target === dlg || e.target.closest('.dialog-close')) { dlg.close(); return; }
     const more = e.target.closest('[data-asm-sub]'), back = e.target.closest('[data-asm-back]');
     const cur = sessions.find(x => x.id === dlg.dataset.session);
     if (more && cur) { sessionDialog(cur, more.dataset.asmSub); dlg.querySelector('[data-asm-back]')?.focus(); }
     else if (back && cur) { const from = dlg.dataset.sub; sessionDialog(cur); dlg.querySelector(`[data-asm-sub="${from}"]`)?.focus(); }
    });
    dlg.addEventListener('input', e => {
     if (!e.target.matches('[data-roster-search]')) return;
     const q = e.target.value.trim().toLowerCase(); let shown = 0;
     dlg.querySelectorAll('[data-roster-class]').forEach(g => { let n = 0; g.querySelectorAll('[data-name]').forEach(li => { const hit = !q || li.dataset.name.includes(q); li.hidden = !hit; n += hit; }); g.hidden = !n; if (q) g.open = n > 0; shown += n; });
     dlg.querySelector('[data-roster-empty]').hidden = shown > 0;
    });
    page.append(dlg);
   }
   dlg.dataset.status = s.status; dlg.dataset.session = s.id; dlg.dataset.sub = sub || '';
   dlg.innerHTML = `<div class="dialog-header asm-head"><span class="badge ${st.badge} asx-badge"><span class="chart-swatch" style="--swatch: ${st.swatch}" aria-hidden="true"></span>${st.label}</span>
     <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close">${icon('x')}</button>
     <h2 class="dialog-title" id="asm-title">${esc(s.title)}</h2>
     <p class="asm-meta text-body-base text-muted-foreground"><span>${esc(s.subject)}</span>${classMeta(f)}${when}</p></div>
    <div class="dialog-body asm-body">${body}</div>
    <hr class="separator asm-rule">
    <div class="dialog-footer asm-foot">${foot}</div>`;
   if (!dlg.open) dlg.showModal();
  }

  function draw() {
   const list = visible();
   page.querySelectorAll('[data-status]').forEach(b => { if (b.matches('.tab')) { b.setAttribute('aria-selected', String(b.dataset.status === status)); b.tabIndex = b.dataset.status === status ? 0 : -1; } });
   page.querySelectorAll('[data-view]').forEach(b => { b.setAttribute('aria-selected', String(b.dataset.view === view)); b.tabIndex = b.dataset.view === view ? 0 : -1; });
   $('[data-cal-title]').textContent = view === 'week' ? weekRange(weekStart) : monthName.format(month);
   $('[data-cal-title]').classList.toggle('sr-only', view === 'month');
   $('[data-month-pick]').hidden = view !== 'month';
   $('[data-month]').innerHTML = Array.from({length:13}, (_, i) => new Date(month.getFullYear(), month.getMonth() + i - 6, 1)).map(m => `<option value="${+m}"${+m === +month ? ' selected' : ''}>${monthName.format(m)}</option>`).join('');
   page.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-label', (b.dataset.step < 0 ? 'Previous ' : 'Next ') + view));
   $('[data-cal-body]').innerHTML = view === 'week' ? weekGrid(list) : monthGrid(list);
   const day = on(list, selected);
   $('.as-layout').dataset.expanded = String(expanded);
   $('[data-day-panel]').hidden = expanded;
         $('[data-day-list]').innerHTML = day.length ? day.map(card).join('') : `<div class="empty-state" role="status"><span class="empty-media">${icon('calendar')}</span><p class="text-body-base font-semibold">No sessions on this day</p><p class="text-body-small text-muted-foreground">Pick another day, or change the filters.</p></div>`;
  }

  page.addEventListener('click', e => {
   const link = e.target.closest('a[data-card]');
   if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) { const s = sessions.find(x => x.id === link.dataset.card); if (s) { e.preventDefault(); sessionDialog(s); return; } }
   if (e.target.closest('.as-cp-trigger')) { if (filters.cls[0]) pickGrade = Number(filters.cls[0].slice(6, 7)); drawPicker(); return; }
   const g = e.target.closest('[data-cp-grade]');
   if (g) { pickGrade = Number(g.dataset.cpGrade); drawPicker(); return; }
   const c = e.target.closest('[data-cp-class]');
   if (c) {
    // One class at a time, as on the Overview; picking the selected class again shows all classes.
    filters.cls = filters.cls[0] === c.dataset.cpClass ? [] : [c.dataset.cpClass]; focusId = ''; pickerLabel();
    const wrap = page.querySelector('[data-class-pick]'); wrap.querySelector('.popover').hidden = true;
    const trig = wrap.querySelector('.as-cp-trigger'); trig.setAttribute('aria-expanded', 'false'); trig.focus();
    draw(); return;
   }
   const t = e.target.closest('button');
   if (!t || !page.contains(t)) return;
   if (t.dataset.status && t.matches('.tab')) status = t.dataset.status;
   else if (t.dataset.view) { view = t.dataset.view; if (view === 'month') month = new Date(selected.getFullYear(), selected.getMonth(), 1); else weekStart = addDays(selected, -((selected.getDay() + 6) % 7)); }
   else if (t.dataset.step) { const n = Number(t.dataset.step); if (view === 'week') weekStart = addDays(weekStart, 7 * n); else month = new Date(month.getFullYear(), month.getMonth() + n, 1); }
   else if (t.hasAttribute('data-expand')) expanded = !expanded;
   else if (t.hasAttribute('data-today')) { selected = today; weekStart = cal.weekStart; month = new Date(today.getFullYear(), today.getMonth(), 1); }
   else if (t.dataset.day) { selected = new Date(Number(t.dataset.day)); focusId = ''; }
   else if (t.dataset.session) {
    const s = sessions.find(x => x.id === t.dataset.session);
    selected = s.date; focusId = s.id; expanded = false;
    draw();
    const c = page.querySelector(`[data-card="${CSS.escape(s.id)}"]`);
    c?.scrollIntoView({block:'nearest', behavior:'smooth'});
    c?.focus({preventScroll:true});
    return;
   } else return;
   draw();
  });
  page.addEventListener('change', e => {
   if (e.target.matches('[data-month]')) { month = new Date(Number(e.target.value)); draw(); return; }
   const f = e.target.closest('[data-filter]');
   if (!f) return;
   filters[f.dataset.filter] = f.value;
   focusId = '';
   draw();
  });
  draw();
 }
 });
})();
