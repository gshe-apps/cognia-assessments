/* Shared class records keep Results and class performance in sync. */
window.capTeacherClasses = function() {
    const L = (name, absent, pct, score, status, photo) => ({ name, absent, pct, score, status, photo: photo || '' });
    const E = (name, photo) => ({ name, photo: photo || '' });
    const av = 'assets/avatars/';
    const base = [
      { id: 'math-04', code: 'MATH-04', title: 'Grade 4 Maths', status: 'Active', assessments: 13, assigned: 12, educators: [E('Daniel Okafor', av + 'educator-1.png'), E('Alice Moreau'), E('Hannah Price', av + 'educator-2.png'), E('Jordan Kim'), E('Priya Tan')], learners: [
        L('Jack Alfredo', 0, 50, 80, 'advancing', av + 'learner-jack-alfredo.png'), L('Maria Gonzalez', 0, 75, 21, 'attention', av + 'learner-maria-gonzalez.png'), L('John Robenson', 1, 25, 42, 'steady'),
        L('Emily Carter', 0, 50, 75, 'advancing'), L('David Lee', 5, 25, 13, 'attention'), L('Kathrine Benedict', 0, 0, null, 'notstarted', av + 'learner-kathrine-benedict.png'),
        L('Aaliyah Johnson', 0, 83, 91, 'advancing'), L('Benjamin Nguyen', 2, 42, 58, 'steady'), L('Sienna Patel', 0, 67, 77, 'advancing'),
        L('Tyler Brooks', 4, 17, 34, 'attention'), L('Hana Sato', 1, 50, 62, 'steady'), L('Marcus Reid', 0, 0, null, 'notstarted') ] },
      { id: 'math-05', code: 'MATH-05', title: 'Grade 5 Maths', status: 'Active', assessments: 9, assigned: 8, educators: [E('Alice Moreau'), E('Ravi Shah')], learners: [
        L('Olivia Brown', 0, 75, 88, 'advancing'), L('Noah Wilson', 2, 50, 64, 'steady'), L('Ava Martin', 0, 100, 92, 'advancing'), L('Liam Taylor', 3, 25, 38, 'attention') ] },
      { id: 'math-06', code: 'MATH-06', title: 'Grade 6 Maths', status: 'Active', assessments: 10, assigned: 9, educators: [E('Ravi Shah'), E('Daniel Okafor', av + 'educator-1.png')], learners: [
        L('Zoe Mitchell', 0, 67, 84, 'advancing'), L('Aiden Scott', 3, 33, 47, 'steady'), L('Grace Turner', 6, 22, 29, 'attention'), L('Mason Hall', 0, 0, null, 'notstarted'), L('Ella Wright', 1, 56, 68, 'steady') ] },
      { id: 'ela-04', code: 'ELA-04', title: 'Grade 4 English Language Arts', status: 'Active', assessments: 11, assigned: 10, educators: [E('Jordan Kim'), E('Hannah Price', av + 'educator-2.png'), E('Priya Tan')], learners: [
        L('Mia Thompson', 0, 60, 71, 'advancing'), L('Lucas White', 1, 40, 55, 'steady'), L('Sofia Harris', 0, 0, null, 'notstarted'), L('Ethan Clark', 4, 30, 34, 'attention') ] },
      { id: 'ela-05', code: 'ELA-05', title: 'Grade 5 English Language Arts', status: 'Active', assessments: 7, assigned: 6, educators: [E('Daniel Okafor', av + 'educator-1.png')], learners: [
        L('Isla Lewis', 0, 50, 79, 'advancing'), L('Jack Walker', 0, 50, 61, 'steady'), L('Chloe Young', 2, 33, 58, 'steady'), L('Leo King', 0, 67, 83, 'advancing') ] },
      { id: 'ela-06', code: 'ELA-06', title: 'Grade 6 English Language Arts', status: 'Active', assessments: 8, assigned: 7, educators: [E('Priya Tan'), E('Jordan Kim'), E('Alice Moreau')], learners: [
        L('Harper Adams', 0, 71, 86, 'advancing'), L('Owen Baker', 2, 43, 59, 'steady'), L('Lily Nelson', 0, 86, 91, 'advancing'), L('Caleb Rivera', 4, 14, 31, 'attention'), L('Ruby Campbell', 0, 57, 73, 'advancing') ] },
    ];
    try { return base.concat(JSON.parse(localStorage.getItem('cogniaTeacherClassesV1')||'[]').filter(c=>c.id&&c.title&&Array.isArray(c.learners))); } catch { return base; }
};


/* 30 Nov: Results hub (CAP-T13). Three views on one page, all following This week / This month:
   - Overview: the results dashboard that used to sit on the educator Overview's Results tab (moved here unchanged),
     then the tasks that need the teacher (scoring, review, live results).
   - Classes: every class against the 50% benchmark; a class opens its own results, assessments and learners.
   - Learners: every learner, searchable and filterable by class and benchmark status.
   Sample data only. The numbers match the educator Home chart (5 Oct to 2 Nov) and the results in overview-calendar-data.js. */
(() => {
 const BENCHMARK = 50;
 const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const paths = {
  trendDown: '<path d="M16 17h6v-6" /><path d="m22 17-8.5-8.5-5 5L2 7" />',
  trendUp: '<path d="M16 7h6v6" /><path d="m22 7-8.5 8.5-5-5L2 17" />',
  minus: '<path d="M5 12h14" />',
  chevron: '<path d="m9 18 6-6-6-6" />',
  chevronLeft: '<path d="m15 18-6-6 6-6" />',
  search: '<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />',
  x: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
  chevronsUpDown: '<path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  alert: '<circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />',
  circleCheck: '<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />',
  radio: '<path d="M16.247 7.761a6 6 0 0 1 0 8.478" /><path d="M19.075 4.933a10 10 0 0 1 0 14.134" /><path d="M4.925 19.067a10 10 0 0 1 0-14.134" /><path d="M7.753 16.239a6 6 0 0 1 0-8.478" /><circle cx="12" cy="12" r="2" />',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />',
 };
 const icon = (name, cls = '') => `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;

 // Same points as the educator Home chart.
 const trend = [
  {label:'5 Oct', value:44, completed:92},
  {label:'12 Oct', value:47, completed:88},
  {label:'19 Oct', value:51, completed:95},
  {label:'26 Oct', value:46, completed:90},
  {label:'Today', value:48, completed:97}
 ];
 const classes = [
  {name:'Grade 5A', grade:'5', at:14, total:24, change:4},
  {name:'Grade 5B', grade:'5', at:13, total:24, change:2},
  {name:'Grade 6A', grade:'6', at:9, total:24, change:-6},
  {name:'Grade 6B', grade:'6', at:9, total:22, change:-3},
  {name:'Grade 7A', grade:'7', at:12, total:24, change:1},
  {name:'Grade 7B', grade:'7', at:9, total:22, change:-2}
 ];
 const subjectOf = {Fractions:'Mathematics', Ratios:'Mathematics', Algebra:'Mathematics', Geometry:'Mathematics', Data:'Mathematics',
  'Life science':'Science', 'Physical science':'Science', 'Earth science':'Science'};
 const calendar = () => window.capOverviewCalendar || {};
 const assessments = () => (calendar().overviewResults || []).map(a => ({...a, grade:a.cls.match(/\d/)[0], subject:subjectOf[a.skill]}));
 // The lowest learners, by name, with their averages (the same learners score lowest in overview-calendar-data.js).
 const lowest = {'Mason Reed':31, 'Lily Chen':34, 'Noah Patel':35, 'Ava Johnson':37, 'Ethan Wright':38, 'Zoe Martinez':39,
  'Liam O’Brien':40, 'Isla Nguyen':41, 'Oliver Hughes':42, 'Mia Thompson':43, 'Jack Wilson':44, 'Sofia Rossi':44};
 const photos = {'Mason Reed':'learner-jack-alfredo.png', 'Zoe Martinez':'learner-maria-gonzalez.png', 'Ava Johnson':'learner-kathrine-benedict.png'};

 // This week is 27 Oct to 2 Nov.
 const weekOf = {'Grade 5A':{at:15, change:3}, 'Grade 5B':{at:13, change:0}, 'Grade 6A':{at:8, change:-2}, 'Grade 6B':{at:10, change:1}, 'Grade 7A':{at:12, change:0}, 'Grade 7B':{at:9, change:-1}};
 const inWeek = date => ['27 Oct','28 Oct','29 Oct','30 Oct','31 Oct','1 Nov','2 Nov'].includes(date);
 const classesFor = () => classes.map(c => state.period === 'week' ? {...c, ...weekOf[c.name]} : c);
 const assessmentsFor = () => assessments().filter(a => state.period === 'month' || inWeek(a.date));
 const totalLearners = classes.reduce((t, c) => t + c.total, 0);
 const overallFor = () => Math.round(classesFor().reduce((t, c) => t + c.at, 0) / totalLearners * 100);
 const completionFor = () => state.period === 'week' ? trend[trend.length - 1].completed : Math.round(trend.reduce((t, p) => t + p.completed, 0) / trend.length);
 const periodLabel = () => state.period === 'week' ? 'This week' : 'This month';
 const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + '%';
 const share = (n, of) => (of ? Math.round(n / of * 100) : 0) + '%';
 const initials = name => name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
 const count = n => `<span class="badge badge-secondary">${n}</span>`;

 // 30 Nov: every learner in every class. The learners Overview names come first in their class (they score lowest in
 // overview-calendar-data.js); the rest of each class gets its own sample names, so no name repeats across classes.
 // In each class the lowest (class size minus those at or above benchmark) are below benchmark, so the counts always
 // match the chart and the This week card.
 const named = {'Grade 6A':['Mason Reed','Lily Chen','Ava Johnson','Sofia Rossi'], 'Grade 6B':['Noah Patel','Zoe Martinez','Oliver Hughes'],
  'Grade 7B':['Ethan Wright','Isla Nguyen'], 'Grade 7A':['Mia Thompson'], 'Grade 5B':['Liam O’Brien'], 'Grade 5A':['Jack Wilson']};
 const FIRST = ['Aiden','Amara','Ben','Chloe','Daniel','Emma','Finn','Grace','Harper','Isaac','Jade','Kai','Leo','Maya','Nina','Owen','Priya','Quinn','Ruby','Sam','Tara','Uma','Victor','Willow','Xavier','Yara'];
 const LAST = ['Brooks','Singh','Clarke','Martin','Kim','Lewis','Walker','Lee','Scott','Turner','Morgan','Robinson','Adams','Patel','Lopez','Hall','Shah','Baker','Evans','Carter','Young','Reddy','Diaz','Green','Bell','Hassan'];
 function namesOf(cls, size) {
  const k = classes.findIndex(c => c.name === cls);
  const own = named[cls] || [];
  return [...own, ...Array.from({length:size - own.length}, (_, i) => FIRST[(i + 5 * k) % 26] + ' ' + LAST[(i + 11 * k) % 26])];
 }
 function rosterFor() {
  const results = assessmentsFor();
  return classesFor().flatMap((c, k) => {
   const taken = results.filter(a => a.cls === c.name).length;
   const belowCount = c.total - c.at;
   return namesOf(c.name, c.total).map((name, i) => {
    const below = i < belowCount;
    const avg = below ? (lowest[name] ?? 49 - (i % 6)) : 50 + ((i * 37 + k * 11) % 43);
    const done = taken && i % 7 === 3 && taken > 1 ? taken - 1 : taken;
    return {name, cls:c.name, grade:c.grade, avg, below, done, taken};
   });
  });
 }

 const average = list => Math.round(list.reduce((t, a) => t + a.pct, 0) / list.length);
 const groupBy = (list, key) => [...new Set(list.map(a => a[key]))].map(value => {
  const group = list.filter(a => a[key] === value);
  const events = calendar().resultEvents || [];
  let below = 0, taken = 0;
  group.forEach(a => {
   const e = events.find(x => x.id === a.id);
   if (!e) return;
   const max = e.questions.reduce((t, q) => t + q.marks, 0);
   e.scores.forEach(([, marks]) => { taken++; if (marks.reduce((t, m) => t + m, 0) / max * 100 < BENCHMARK) below++; });
  });
  return {key:value, name:value, pct:average(group), below:taken ? Math.round(below / taken * 100) : null};
 }).sort((a, b) => a.pct - b.pct);
 function dimensionsFor() {
  const cls = classesFor();
  const grades = ['5','6','7'].map(grade => {
   const list = cls.filter(c => c.grade === grade);
   const at = list.reduce((t, c) => t + c.at, 0), total = list.reduce((t, c) => t + c.total, 0);
   return {key:grade, name:'Grade ' + grade, pct:Math.round(at / total * 100), below:Math.round((total - at) / total * 100)};
  });
  return {
   cls: {label:'Class', items:cls.map(c => ({key:c.name, name:c.name, pct:Math.round(c.at / c.total * 100), below:Math.round((c.total - c.at) / c.total * 100), change:c.change}))},
   grade: {label:'Grade', items:grades},
   subject: {label:'Subject', items:groupBy(assessmentsFor(), 'subject')}
  };
 }

 const params = new URLSearchParams(location.search);
 const TABS = {classes:'Classes', learners:'Learners'};
 const state = {
  tab: params.get('tab') === 'learners' || params.get('view') === 'learners' ? 'learners' : 'classes',
  cls: params.get('class') || '',
  period: 'week', dim: 'cls',
  learnerScope:'all', learnerRange:'year', learnerGroup:'', query: '', status: params.get('status') || 'all', classFilter: 'all', page: 1, clsStatus: 'all',
  ovCls: params.get('class') || '', range: 'year', cmp: true, lowerTab: 'follow', stdOff: new Set(), prio: '', prioTab: 'all', ovRes: '', ovCut: 60, ovDir: 'below', ovFresh: true, ovSide: 'actions'
 };
 let dimensions = dimensionsFor();
 const PAGE_SIZE = 25;
 // 30 Nov: this week's headline for the educator Overview's priorities panel (the same numbers as Results).
 window.capResultsSnapshot = () => {
  const week = classes.map(c => ({...c, ...weekOf[c.name]}));
  const below = week.reduce((t, c) => t + c.total - c.at, 0);
  const lowestClass = week.slice().sort((a, b) => a.at / a.total - b.at / b.total)[0];
  return {below, total:totalLearners, lowestClass:{name:lowestClass.name, pct:Math.round(lowestClass.at / lowestClass.total * 100), below:lowestClass.total - lowestClass.at}};
 };

 // 1 Dec: the educator Overview's Class performance card: the average learner score this term, overall and by class.
 window.capClassPerformance = () => {
  const roster = classes.flatMap((c, k) => namesOf(c.name, c.total).map((name, i) => {
   const below = i < c.total - c.at;
   return {cls:c.name, avg:below ? (lowest[name] ?? 49 - (i % 6)) : 50 + ((i * 37 + k * 11) % 43)};
  }));
  const mean = list => Math.round(list.reduce((t, l) => t + l.avg, 0) / list.length);
  // trend: SAMPLE change in average score since last term (percentage points). The prototype stores no earlier terms.
  return {overall:mean(roster), trend:4, classes:classes.map(c => ({name:c.name, pct:mean(roster.filter(l => l.cls === c.name))}))};
 };

 // ---------- Overview: the dashboard moved from the educator Overview ----------
 function barChart() {
  const dim = dimensions[state.dim];
  const avg = overallFor();
  // The benchmark is the origin: bars go up above it and down below, scaled to the largest gap (rounded up to 10).
  const range = Math.max(10, Math.ceil(Math.max(...dim.items.map(i => Math.abs(i.pct - BENCHMARK)), Math.abs(avg - BENCHMARK)) / 10) * 10);
  const versus = pct => pct > BENCHMARK ? `Above benchmark by ${pct - BENCHMARK}%` : pct < BENCHMARK ? `Below benchmark by ${BENCHMARK - pct}%` : 'At benchmark';
  const bar = item => {
   const side = item.pct > BENCHMARK ? 'is-above' : item.pct < BENCHMARK ? 'is-below' : 'is-at';
   const up = item.pct >= BENCHMARK;
   const gap = item.pct > BENCHMARK ? ['Above benchmark by', (item.pct - BENCHMARK) + '%'] : item.pct < BENCHMARK ? ['Below benchmark by', (BENCHMARK - item.pct) + '%'] : ['At benchmark', BENCHMARK + '%'];
   const rows = [gap, ...(item.below == null ? [] : [['Learners below benchmark', item.below + '%']])];
   const tip = `<span class="chart-tooltip od-res-tip" aria-hidden="true"><span class="od-res-tip-head font-semibold">${esc(item.name)}${icon(up ? 'trendUp' : 'trendDown', up ? 'icon-success' : 'icon-destructive')}</span>${rows.map(([k, v]) => `<span>${k}</span><span class="od-res-tip-value font-semibold">${v}</span>`).join('')}</span>`;
   const label = `${esc(item.name)}: ${versus(item.pct)}${item.below == null ? '' : `, ${item.below}% of learners below benchmark`}`;
   // 30 Nov: a class bar opens that class.
   const open = state.dim === 'cls' ? ` data-open-class="${esc(item.key)}"` : '';
   return `<div class="od-res-col ${side}" role="listitem">
    <span class="od-res-vbar ${side}" style="--size:${(Math.abs(item.pct - BENCHMARK) / range).toFixed(3)}"${open}><span class="od-res-vfill"></span>${tip}<span class="sr-only">${label}</span></span>
    <span class="od-res-name text-body-small">${esc(item.name)}</span>
   </div>`;
  };
  return `<div class="chart od-res-vchart is-growing">
   <div class="od-res-cols" role="list" aria-label="${esc(dim.label)} results against the ${BENCHMARK}% benchmark, average ${avg}%">
    <span class="od-res-line od-res-bench-line" aria-hidden="true" data-line><span class="chart-tooltip od-res-line-tip">Benchmark ${BENCHMARK}%</span></span>
    <span class="od-res-line od-res-avg-line ${avg >= BENCHMARK ? 'is-above' : 'is-below'}" aria-hidden="true" style="--avg:${((avg - BENCHMARK) / range).toFixed(3)}"><span class="od-res-avg-label text-body-small">Average ${avg}%</span></span>
    ${dim.items.map(bar).join('')}
   </div>
  </div>`;
 }

 const statRow = (status, label, value, sub) => `<div class="od-res-stat is-${status}">
  <span class="od-res-stat-icon" aria-hidden="true">${icon(status === 'success' ? 'trendUp' : 'trendDown', 'icon-' + status)}</span>
  <span class="od-res-stat-label">${esc(label)}</span>
  <span class="od-res-stat-value">${esc(value)}</span>
  <span class="od-res-stat-sub">${esc(sub)}</span>
 </div>`;
 const lowestStandard = results => [...new Set(results.map(a => a.standard))].map(code => {
  const list = results.filter(a => a.standard === code);
  return {code, pct:Math.round(list.reduce((t, a) => t + a.pct, 0) / list.length)};
 }).sort((a, b) => a.pct - b.pct)[0];

 function summary() {
  const below = classesFor().reduce((t, c) => t + c.total - c.at, 0);
  const results = assessmentsFor(), belowResults = results.filter(a => a.pct < BENCHMARK).length;
  const byChange = dimensions.cls.items.slice().sort((a, b) => b.change - a.change);
  const best = byChange[0];
  const low = lowestStandard(results);
  return `<aside class="od-res-summary" aria-labelledby="od-res-sum-title">
   <h2 class="od-res-summary-title" id="od-res-sum-title">${periodLabel()}</h2>
   ${statRow('destructive', 'Learners below benchmark', share(below, totalLearners), `${below} of ${totalLearners} learners`)}
   ${statRow('destructive', 'Results below benchmark', share(belowResults, results.length), `${belowResults} of ${results.length} assessments`)}
   ${statRow(best.change >= 0 ? 'success' : 'destructive', 'Most improved class', signed(best.change), best.name)}
   ${low ? statRow(low.pct >= BENCHMARK ? 'success' : 'destructive', 'Lowest scoring standard', low.pct + '%', low.code) : ''}
  </aside>`;
 }

 const empty = (title, text, action = '') => `<div class="empty-state"><span class="empty-media">${icon('search')}</span><p class="empty-title">${esc(title)}</p><p>${esc(text)}</p>${action}</div>`;
 const MAX_RESULTS = 8, MAX_LEARNERS = 5;

 // Assessment results as bubbles: the dashed ring is the 50% benchmark, the filled circle's area is the result.
 function assessmentBubbles(list) {
  if (!list.length) return empty('Nothing to show', `No assessment results ${state.period === 'week' ? 'this week' : 'this month'}.`);
  const radius = pct => Math.min(72, Math.max(12, 50 * Math.sqrt(pct / BENCHMARK))).toFixed(1);
  const href = a => calendar().results ? calendar().results.href(a) : '#';
  return `<ul class="od-res-bubbles" role="list">${list.map(a => {
   const above = a.pct >= BENCHMARK;
   return `<li><a class="od-res-bubble" href="${esc(href(a))}" aria-label="${esc(a.title)}, ${esc(a.cls)}, ${esc(a.date)}: ${a.pct}%, ${above ? 'at or above' : 'below'} the ${BENCHMARK}% benchmark. View results">
    <svg class="od-res-bubble-svg" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="${radius(a.pct)}" class="od-res-bubble-fill ${above ? 'is-above' : 'is-below'}"></circle><circle cx="80" cy="80" r="50" class="od-res-bubble-ring"></circle><text x="80" y="89" text-anchor="middle" class="od-res-bubble-value">${a.pct}%</text></svg>
    <span class="text-body-small font-semibold">${esc(a.title)}</span>
    <span class="text-body-small">${esc(a.cls)}</span>
   </a></li>`;
  }).join('')}</ul>`;
 }
 const bubbleKey = `<p class="od-res-bubble-key text-body-small"><span>Benchmark</span><svg viewBox="0 0 56 8" aria-hidden="true"><line x1="0" y1="4" x2="56" y2="4"></line></svg><span>${BENCHMARK}%</span></p>`;

 const avatar = (name, size="lg") => { const i = Array.from(name).reduce((n,c) => n + c.charCodeAt(0), 0) % 10; return photos[name] ? `<span class="avatar avatar-${size}" aria-hidden="true"><img src="assets/avatars/${photos[name]}" alt=""></span>` : `<span class="avatar avatar-${size} rh-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" width="1983" height="793" style="--portrait-column:${i%5};--portrait-row:${Math.floor(i/5)}"></span>`; };
 function learnerCards() {
  const list = rosterFor().filter(l => l.below).sort((a, b) => a.avg - b.avg).slice(0, MAX_LEARNERS);
  if (!list.length) return empty('Nothing to show', 'No learners are below benchmark.');
  return `<ul class="item-group item-group-divided od-res-learners" role="list">${list.map(l => `<li class="item od-res-learner">
   <span class="item-media">${avatar(l.name)}</span>
   <span class="item-content"><span class="item-title">${esc(l.name)}</span><span class="item-description">${esc(l.cls)}</span></span>
   <span class="item-actions od-res-learner-score"><span class="text-body-base font-semibold text-destructive-value">${l.avg}%</span><span class="text-body-small text-muted-foreground">average</span></span>
  </li>`).join('')}</ul>`;
 }

 // The tasks that were the old Results hub: scoring, review and live results.
 function attention() {
  const tests = window.capScoringQueue?.tests() || [];
  const pending = tests.reduce((sum, t) => sum + t.left, 0);
  const results = calendar().results;
  const entries = results?.entries || [];
  const ready = entries.filter(e => !results.isReviewed(e));
  const task = (href, title, sub, badge = '') => `<a class="btn btn-ghost item" href="${esc(href)}"><span class="item-content"><span class="text-body-small font-semibold">${esc(title)}</span><span class="text-body-small text-muted-foreground">${esc(sub)}</span></span>${badge}${icon('chevron')}</a>`;
  const head = (ic, title, badge) => `<div class="results-hub-card-heading"><span class="icon-muted">${icon(ic)}</span><h3 class="text-body-base font-semibold">${title}</h3>${badge}</div>`;
  return `<section class="results-hub-section" aria-labelledby="rh-attention-title"><h2 id="rh-attention-title" class="text-body-base font-semibold">Needs your attention</h2><div class="rh-attention">
   <section class="card"><div class="card-content results-hub-card">${head('alert', 'Scoring', `<span class="badge badge-${pending ? 'destructive' : 'success'}">${pending} responses</span>`)}<div class="results-hub-task-list">${tests.map(t => task(t.href, t.title, t.classLabel, `<span class="badge badge-secondary">${t.left} to score</span>`)).join('') || '<p class="text-body-small">All written responses have been scored.</p>'}</div></div></section>
   <section class="card"><div class="card-content results-hub-card">${head('circleCheck', 'Ready to review', `<span class="badge badge-success">${ready.length} assessments</span>`)}<div class="results-hub-task-list">${ready.map(e => task(results.href(e), e.title, e.classLabel)).join('') || '<p class="text-body-small">All completed assessments have been reviewed.</p>'}</div><a class="btn btn-ghost btn-sm rh-card-link" href="CAP-T17-FeedbackRelease.dc.html">Manage feedback release ${icon('chevron')}</a></div></section>
   <section class="card"><div class="card-content results-hub-card">${head('radio', 'Live now', '<span class="badge badge-info">1 session</span>')}<div class="results-hub-task-list">${task('CAP-T13-Results.dc.html?view=assessment', 'Fractions check', 'Grade 5 Mathematics', '<span class="badge badge-secondary">Live results</span>')}</div></div></section>
  </div></section>`;
 }

 // 1 Dec: the Overview follows the approved mock: two action banners, Results by class with Key takeaways beside it,
 // then Results by topic with the learners below benchmark beside it. The old summary, bubbles and task cards stay
 // available to the class view (classDetail) but are no longer on the Overview.
 Object.assign(paths, {
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />',
  sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /><path d="M20 2v4" /><path d="M22 4h-4" />',
  arrow: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
  target: '<circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />',
  cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /><path d="M22 10v6" /><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />'
 });
 const listJoin = parts => parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
 const sectionHead = (id, title, action = '') => `<div class="rh-ov-head"><h2 class="text-body-base font-semibold" id="${id}">${title}</h2>${action}</div>`;
 const linkButton = (label, attrs) => `<button type="button" class="btn btn-ghost btn-sm rh-ov-link" ${attrs}>${label}${icon('arrow')}</button>`;

 // 1 Dec: the two tasks are compact pills at the top right of the page: how many tests need scoring and how many
 // new results are in, each opening the first one. A pill disappears when there is nothing to do.
 function pills() {
  const tests = (window.capScoringQueue?.tests() || []).filter(t => t.left > 0);
  const results = calendar().results, ready = (results?.entries || []).filter(e => !results.isReviewed(e));
  const pill = (tone, ic, label, href, aria) => `<a class="alert alert-${tone} rh-pill" href="${esc(href)}" aria-label="${esc(aria)}"><span class="rh-pill-icon" aria-hidden="true">${icon(ic)}</span><span class="text-body-base font-semibold">${esc(label)}</span>${icon('arrow')}</a>`;
  const list = [
   tests.length ? pill('destructive', 'clipboard', `${tests.length} need scoring`, tests[0].href, `${tests.length} ${tests.length === 1 ? 'assessment needs' : 'assessments need'} scoring. Continue scoring`) : '',
   ready.length ? pill('success', 'chart', `${ready.length} new ${ready.length === 1 ? 'result' : 'results'}`, results.href(ready[0]), `${ready.length} new ${ready.length === 1 ? 'result is' : 'results are'} in. Review results`) : ''
  ].filter(Boolean);
  return list.length ? `<div class="rh-pills">${list.join('')}</div>` : '';
 }

 // ---------- Overview (9 Dec 2026): one class at a time, from its latest marked assessment ----------
 // The class switcher puts the class with most need first. The threshold on the learner chart only selects learners
 // (it never sets proficiency); Recommended actions, Other class insights and Learner insights follow the selection.
 // Findings come from the shared analysis in results-insights.js (window.capResultsAnalysis). Illustrative data.
 const RA = () => window.capResultsAnalysis;
 const OV = {w:800, h:280, l:44, r:16, t:16, b:28};
 OV.pw = OV.w - OV.l - OV.r; OV.ph = OV.h - OV.t - OV.b;
 const ovY = v => (OV.t + OV.ph * (1 - v / 100)).toFixed(1);
 const ovCache = new Map();
 let ovM = null;
 const analysisOf = id => { if (!ovCache.has(id)) ovCache.set(id, RA()?.model(eventOf(id)) || null); return ovCache.get(id); };
 const classResults = name => allResults().filter(a => a.cls === name && eventOf(a.id)).sort((a, b) => eventOf(b.id).date - eventOf(a.id).date);
 const anyStatus = (l, s) => Object.values(l.by).some(x => x.status === s);
 function classCards() {
  return classes.map(c => {
   const r = classResults(c.name)[0], M = r && analysisOf(r.id);
   if (!M) return {c, need:-1, label:'No marked results'};
   const sup = M.learners.filter(l => anyStatus(l, 'support')).length, ev = M.learners.filter(l => anyStatus(l, 'evidence')).length;
   const fs = RA().findings(M, M.learners), uc = fs.find(f => f.id === 'uc'), ready = fs.find(f => f.id === 'ready');
   const label = sup ? `${sup} need support` : ev ? `${ev} need evidence` : uc ? `${uc.learners.length} may be underchallenged` : ready ? `${ready.learners.length} ready for extension` : 'On track';
   const short = sup ? `${sup} support` : ev ? `${ev} evidence` : uc || ready ? `${(uc || ready).learners.length} enrichment` : 'On track';
   return {c, need:sup / M.learners.length * 100 + (ev ? 1 : 0), sup, label, short, title:r.title};
  }).sort((a, b) => b.need - a.need);
 }
 const ovScored = M => M.learners.filter(l => l.scoredMax > 0).sort((a, b) => a.pct - b.pct);
 const ovSelected = M => ovScored(M).filter(l => state.ovDir === 'above' ? l.pct >= state.ovCut : l.pct <= state.ovCut);
 const ovCountText = M => `${ovSelected(M).length} of ${ovScored(M).length} scored learners selected`;
 function ovChart(M) {
  const sc = ovScored(M), n = sc.length, bw = OV.pw / Math.max(1, n), cut = state.ovCut, sel = l => state.ovDir === 'above' ? l.pct >= cut : l.pct <= cut;
  const unscored = M.learners.length - n;
  const grid = [0, 25, 50, 75, 100].map(v => `<line class="rh-perf-grid" x1="${OV.l}" x2="${OV.w - OV.r}" y1="${ovY(v)}" y2="${ovY(v)}"/><text class="rh-perf-axis" x="${OV.l - 8}" y="${ovY(v)}" dy="4" text-anchor="end">${v}%</text>`).join('');
  const bars = sc.map((l, i) => `<rect class="rh-perf-bar${sel(l) ? ' is-selected' : ''}" data-v="${l.pct}" x="${(OV.l + i * bw + bw * .14).toFixed(1)}" y="${ovY(l.pct)}" width="${(bw * .72).toFixed(1)}" height="${(OV.ph * l.pct / 100).toFixed(1)}"><title>${esc(l.name)}: ${l.pct}%</title></rect>
   <text class="rh-perf-axis" x="${(OV.l + i * bw + bw / 2).toFixed(1)}" y="${OV.h - 8}" text-anchor="middle">${esc(initials(l.name))}</text>`).join('');
  return `<div class="rh-lp">
   <div class="rh-lp-head"><div class="rh-ov-titles"><h2 class="text-body-base font-semibold" id="rh-lp-title">Learner performance</h2><p class="text-body-small text-muted-foreground">Drag the threshold to select learners. Choose at or below, or at or above.</p></div>
    <div class="rh-lp-controls"><div class="tabs-list" role="group" aria-label="Select learners">${[['below', 'At or below'], ['above', 'At or above']].map(([k, label]) => `<button type="button" class="tab" aria-pressed="${state.ovDir === k}" data-ov-dir="${k}">${label}</button>`).join('')}</div>
     <label class="rh-lp-cut"><input class="input" type="number" min="0" max="100" step="1" value="${cut}" data-ov-cut-input aria-label="Threshold percentage"><span class="text-body-small" aria-hidden="true">%</span></label></div>
   </div>
   <svg class="rh-perf-svg" data-ov-svg viewBox="0 0 ${OV.w} ${OV.h}" role="img" aria-labelledby="rh-lp-title" aria-describedby="rh-lp-count">
    ${grid}${bars}
    <g class="rh-perf-cut" data-ov-line transform="translate(0 ${ovY(cut)})"><line x1="${OV.l}" x2="${OV.w - OV.r}" y1="0" y2="0"/><rect class="rh-perf-hit" x="${OV.l}" y="-12" width="${OV.pw}" height="24"/><circle cx="${OV.w - OV.r - 6}" cy="0" r="6"/><text class="rh-perf-axis" x="${OV.w - OV.r - 18}" y="-10" text-anchor="end" data-ov-line-label>${cut}%</text></g>
   </svg>
   <div class="rh-lp-foot text-body-small"><span class="font-semibold" id="rh-lp-count" data-ov-count aria-live="polite">${ovCountText(M)}</span><a class="btn btn-ghost btn-sm" href="${esc(RA().resultsUrl(M, {rtab:'learners'}))}">View learners</a><span class="text-muted-foreground">Selection does not determine proficiency.${unscored ? ` ${unscored} learner${unscored === 1 ? '' : 's'} with no scored responses ${unscored === 1 ? 'is' : 'are'} not shown.` : ''}</span></div>
  </div>`;
 }
 const ovAction = (f, primary) => f.action.follow ? `<button type="button" class="btn btn-sm${primary ? '' : ' btn-outline'}" data-ov-follow="${esc(f.id)}">${esc(f.action.label)}</button>` : `<a class="btn btn-sm btn-outline" href="${esc(f.action.href)}">${esc(f.action.label)}</a>`;
 const ovTone = {support:'destructive', dok:'warning', errors:'warning', evidence:'warning', uc:'accent', ready:'success', prof:'success'};
 const ovIcon = {support:'trendDown', dok:'trendDown', errors:'clipboard', evidence:'search', uc:'trendUp', ready:'trendUp', prof:'check'};
 const findRow = f => `<li class="item rh-find"><span class="rh-take-icon is-${ovTone[f.kind]}" aria-hidden="true">${icon(ovIcon[f.kind])}</span><div class="item-content"><span class="text-body-base font-semibold">${esc(f.title)}</span>
   <span class="text-body-small">${f.learners.length} learner${f.learners.length === 1 ? '' : 's'}, ${esc(f.detail)}, ${esc(f.std)}</span><span class="item-description">${esc(f.why)}</span><span class="rh-find-action">${f.action.html}</span></div></li>`;
 // Side card: Recommended actions (follow the selection) or Class insights (everything else the evidence shows).
 function ovSide(M) {
  const sel = ovSelected(M), acts = sel.length ? RA().findings(M, sel) : [], shown = new Set(acts.map(f => f.id));
  const other = RA().findings(M, M.learners).filter(f => !shown.has(f.id));
  const tab = state.ovSide, list = tab === 'insights' ? other : acts, where = tab === 'insights' ? 'data-ov-scope="class"' : '';
  const sub = tab === 'insights' ? 'Backed by scored evidence for the rest of the class.' : `For ${sel.length} selected learner${sel.length === 1 ? '' : 's'}, most urgent first. Learners may appear in more than one finding.`;
  const body = list.length ? `<ul class="item-group item-group-divided rh-finds" role="list" ${where}>${list.map((f, i) => findRow({...f, action:{...f.action, html:ovAction(f, tab === 'actions' && i === 0)}})).join('')}</ul>`
   : tab === 'insights' ? '<p class="text-body-small">Every finding for this class is in Recommended actions.</p>' : empty('No learners selected', 'Move the threshold to select learners.');
  return `<div class="card-content rh-ov2-side">
   <div class="tabs-list rh-side-tabs" role="group" aria-label="Findings">${[['actions', 'Recommended actions'], ['insights', 'Class insights']].map(([k, label]) => `<button type="button" class="tab" aria-pressed="${tab === k}" data-ov-side="${k}">${label}${k === 'insights' && other.length ? `<span class="badge badge-secondary">${other.length}</span>` : ''}</button>`).join('')}</div>
   <p class="text-body-small text-muted-foreground" id="rh-side-sub">${esc(sub)}</p>
   <div class="rh-ov2-scroll" tabindex="0" role="region" aria-labelledby="rh-side-sub">${body}</div>
  </div>`;
 }
 // ---------- Classes (9 Dec 2026): Class growth over time, or one Assessment's performance ----------
 const RANGES = {year:['This school year', new Date(2026, 0, 1)], six:['Last 6 months', new Date(2026, 4, 18)], three:['Last 3 months', new Date(2026, 7, 18)]};
 const dateOf = a => eventOf(a.id).date;
 const inRange = name => classResults(name).filter(a => dateOf(a) >= RANGES[state.range][1]);
 const MONTH = new Intl.DateTimeFormat('en-US', {month:'short'});
 const pp = d => d == null ? '<span class="text-muted-foreground">—</span>' : `<span class="badge ${d > 0 ? 'badge-success' : d < 0 ? 'badge-destructive' : 'badge-secondary'}">${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)} pp</span>`;
 // A Standard's series in the range, oldest first; named after its latest assessment.
 function standardsOf(name) {
  const by = new Map();
  inRange(name).slice().reverse().forEach(a => { if (!by.has(a.standard)) by.set(a.standard, []); by.get(a.standard).push(a); });
  return [...by.entries()].map(([code, list]) => { const latest = list[list.length - 1], prev = list[list.length - 2];
   return {code, name:latest.title, list, latest, prev, change:prev ? latest.pct - prev.pct : null}; });
 }
 const LINE_TONES = ['info', 'success', 'chart-3', 'accent-300'];
 // ---------- Learning progression (10 Dec 2026): block chart filled from the bottom, with Compare Standards ----------
 // Year view: one column per assessment (class average). Choosing an assessment: one column per scored learner.
 // Compare Standards draws a line per Standard (year) or per skill (one assessment) over the blocks.
 function progressData(name) {
  const list = inRange(name).slice().reverse(), res = list.find(a => a.id === state.ovRes);
  if (res) {
   const M = analysisOf(res.id), sc = M ? ovScored(M) : [];
   return {res, M, cols:sc.map(l => ({key:l.name, pct:l.pct, title:`${l.name}: ${l.pct}%`})),
    groups:sc.map(l => ({keys:[l.name], text:initials(l.name)})),
    series:(M ? M.skills : []).map(sk => ({code:sk.key, name:`${sk.name} (${sk.std})`, pts:sc.filter(l => typeof l.by[sk.key]?.pct === 'number' && l.by[sk.key].status !== 'evidence').map(l => ({key:l.name, pct:l.by[sk.key].pct, title:`${l.name}, ${sk.name}: ${l.by[sk.key].pct}%`}))})).filter(s => s.pts.length > 1),
    label:`${res.title}, ${res.date}: each column is one learner's score, lowest first.`};
  }
  // Presentation-only illustrative monthly progression. Recorded monthly results override mock points;
  // no synthetic event is added to the assessment library, recommendations, scoring or learner evidence.
  const stds=standardsOf(name), cols=[], series=stds.map((s,i)=>{
   const actual=new Map();
   s.list.forEach(a=>actual.set(dateOf(a).getMonth(),a));
   const anchor=[...actual.entries()].sort((a,b)=>a[0]-b[0]), first=anchor[0], last=anchor.at(-1);
   const start=Math.max(12, first[1].pct-18-i*3), goal=Math.min(94,last[1].pct+14+i*2);
   const pts=Array.from({length:12},(_,month)=>{
    const observed=actual.get(month);
    let score;
    if(observed) score=observed.pct;
    else {
     const prev=anchor.filter(a=>a[0]<month).at(-1)||[-1,{pct:start}], next=anchor.find(a=>a[0]>month)||[12,{pct:goal}];
     score=Math.round(prev[1].pct+(next[1].pct-prev[1].pct)*(month-prev[0])/(next[0]-prev[0]));
     score=Math.max(0,Math.min(100,score+((month+i*2)%3-1)*2));
    }
    const key=s.code+'-'+month, title=`${s.name}, ${MONTH.format(new Date(2026,month,1))}: ${score}% (${observed?'recorded prototype result':'illustrative mock data'})`;
    const p={key,month,day:month===11?29:15,pct:score,title,mock:!observed}; cols.push(p); return p;
   });
   return {code:s.code,name:s.name,pts};
  });
  return {cols, groups:[], series, mock:true, label:'Illustrative monthly progression with existing prototype results retained. Synthetic points are chart-only.'};
 }
 function growthChart(name) {
  const D = progressData(name);
  if (!D.cols.length) return empty('No results in this range', 'Choose a longer date range or another assessment.');
  const W = 1328, H = 249, l = 74, r = 104, t = 12, b = 38, pw = W - l - r, ph = H - t - b, ROWS = 16, gap = 2;
  const yearly = !D.res, step = pw / D.cols.length, ch = ph / ROWS, idx = new Map(D.cols.map((c, i) => [c.key, i]));
  const xAt = key => { const c=D.cols[idx.get(key)]; return yearly ? l+pw*(c.month+(c.day-.5)/31)/12 : l+step*(idx.get(key)+.5); }, y = v => (t + ph * (1 - v / 100)).toFixed(1);
  const on = Boolean(D.series.length), picked = D.series.filter(s => !state.stdOff.has(s.code));
  const axis = [0,50,100].map(v => `<text class="rh-perf-axis" x="0" y="${y(v)}" dy="4" text-anchor="start">${v}%</text>`).join('');
  const N=yearly?67:Math.max(1,D.cols.length*3), cw=pw/N;
  const blocks=Array.from({length:N},(_,i)=>Array.from({length:ROWS},(_,k)=>`<rect class="rh-block" x="${l+i*cw+1}" y="${t+k*ch+1}" width="${Math.max(1,cw-2)}" height="${ch-2}" rx="1"/>`).join('')).join('');
  const labels=yearly?Array.from({length:12},(_,i)=>`<text class="rh-perf-axis" x="${l+pw*(i+.5)/12}" y="${H-8}" text-anchor="middle">${MONTH.format(new Date(2026,i,1))}</text>`).join(''):D.groups.map(g=>`<text class="rh-perf-axis" x="${xAt(g.keys[0])}" y="${H-8}" text-anchor="middle">${esc(g.text)}</text>`).join('');
  const endY=[]; const series=on?picked:[{name:'Assessment score',pts:D.cols}], lines=series.map((s,i)=>{
   const tone=LINE_TONES[(on?D.series.indexOf(s):0)%LINE_TONES.length], pts=s.pts.map(p=>[xAt(p.key),Number(y(p.pct)),p]), last=pts.at(-1);
   if(!last)return '';
   const cells=pts.map(([x,z,p])=>{const prior=yearly?Math.floor((x-l)/cw):Math.floor((x-l)/cw);const start=yearly?Math.floor(p.month*N/12):Math.max(0,prior);const count=yearly?Math.floor((p.month+1)*N/12)-start:Math.min(2,N-start);const row=Math.max(0,Math.min(ROWS-1,Math.round((z-t)/ch)));return `<g><title>${esc(p.title)}</title>${Array.from({length:count},(_,j)=>`<rect class="rh-growth-tag" opacity=".75" x="${l+(start+j)*cw+1}" y="${t+row*ch+1}" width="${Math.max(1,cw-2)}" height="${ch-2}" rx="1"/>`).join('')}</g>`;}).join('');
   let tagY=last[1]; while(endY.some(v=>Math.abs(v-tagY)<29))tagY+=29; endY.push(tagY); return `<g class="rh-growth-line is-${tone}">${cells}<line class="rh-reference-endline" x1="${W-r-4}" y1="${last[1]}" x2="${W-r+12}" y2="${last[1]}"/><circle cx="${W-r+12}" cy="${last[1]}" r="6"/><rect class="rh-reference-endbadge" x="${W-r+31}" y="${tagY-15}" width="64" height="30" rx="12"/><text class="rh-growth-tag-text" x="${W-r+63}" y="${tagY+6}" text-anchor="middle">${last[2].pct}%</text></g>`;
  }).join('');
  const aria = `${D.label} ${D.cols.map(c => c.title).join('; ')}.${on ? ' ' + picked.map(s => `${s.name}: ${s.pts.map(p => p.pct + '%').join(', ')}.`).join(' ') : ''}`;
  const what = D.res ? 'skills' : 'Standards'; const list=inRange(name);
  return `<div class="rh-growth-controls">
    ${on ? D.series.map((s, i) => `<label class="rh-growth-std is-${LINE_TONES[i % LINE_TONES.length]}"><input type="checkbox" class="checkbox" data-std="${esc(s.code)}"${state.stdOff.has(s.code) ? '' : ' checked'}><span class="text-body-small">${esc(s.name)}</span></label>`).join('')
     : `<ul class="chart-legend rh-block-legend"><li><span class="chart-swatch rh-swatch-on" aria-hidden="true"></span>Comparable scored evidence</li><li><span class="chart-swatch rh-swatch-off" aria-hidden="true"></span>Unfilled score</li></ul>`}<div class="rh-assessment-picker"><select class="select select-md" data-ov-res aria-label="Assessment"><option value="">All comparable assessments</option>${list.map(a=>`<option value="${esc(a.id)}"${a.id===state.ovRes?' selected':''}>${esc(a.title)}</option>`).join('')}</select></div></div>
   <svg class="rh-growth-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">${axis}${blocks}${labels}${lines}</svg>
   `;
 }
 // Priorities across every class, from each class's latest marked assessment.
 const PRIO_GROUP = {support:'support', dok:'support', errors:'support', evidence:'evidence', uc:'extension', ready:'extension'};
 function allPriorities(name, learnerRange) {
  return classes.filter(c => !name || c.name === name).flatMap(c => {
   const r = learnerRange ? classResults(c.name).find(a => dateOf(a) >= RANGES[learnerRange][1]) : (name && state.ovRes ? classResults(c.name).find(a => a.id === state.ovRes) : null) || classResults(c.name)[0], M = r && analysisOf(r.id);
   if (!M) return [];
   const stds = standardsOf(c.name);
   return RA().findings(M, M.learners).filter(f => PRIO_GROUP[f.kind]).map(f => {
    const s = stds.find(x => f.std && f.std.split(', ').includes(x.code)), group = PRIO_GROUP[f.kind];
    const badge = f.kind === 'support' ? (s?.prev && s.prev.pct < BENCHMARK ? ['destructive', 'Persistent gap'] : ['destructive', 'Needs support']) : group === 'support' ? ['warning', 'Needs support'] : group === 'evidence' ? ['secondary', 'Insufficient evidence'] : ['success', 'Check readiness'];
    return {id:`${c.name}|${f.id}`, cls:c.name, M, f, s, group, badge, title:f.kind === 'support' ? f.detail : f.title};
   });
  }).sort((a, b) => ['support', 'evidence', 'extension'].indexOf(a.group) - ['support', 'evidence', 'extension'].indexOf(b.group) || (a.f.kind === 'support' ? 0 : 1) - (b.f.kind === 'support' ? 0 : 1) || b.f.learners.length - a.f.learners.length);
 }
 function prioritiesCard(list, focus) {
  const tab = state.prioTab, shown = tab === 'all' ? list.slice(0, 4) : list.filter(p => p.group === tab).slice(0, 5);
  return `<div class="card-content rh-prio-inner">
   <div class="rh-prio-head"><div class="rh-ov-titles"><h2 class="text-subheading font-semibold" id="rh-prio-title">Needs attention</h2><p class="text-body-small text-muted-foreground">Highest priority first</p></div></div><div class="tabs-list assessment-source-switcher rh-prio-tabs" role="tablist" aria-label="Priority filters">${[['all','All'],['support','Support'],['evidence','Evidence'],['extension','Extension']].map(([key,label])=>`<button class="tab" type="button" role="tab" aria-selected="${tab===key}" data-prio-tab="${key}">${label}</button>`).join('')}</div>

   ${shown.length ? `<ul class="item-group item-group-divided rh-prio-list" role="list" id="rh-prio-list">${shown.map(p => `<li><button type="button" class="btn btn-ghost rh-prio-pick${p === focus ? ' alert-info' : ''}" aria-pressed="${p === focus}" data-prio-pick="${esc(p.id)}"><span class="item-media-icon rh-prio-icon alert-${p.group === 'extension' ? 'success' : p.f.kind === 'support' ? 'info' : p.group === 'support' ? 'warning' : 'info'}" data-tone="${p.group}" aria-hidden="true">${icon(ovIcon[p.f.kind])}</span>
     <span class="rh-prio-text"><span class="text-body-base font-semibold">${esc(p.title)}</span><span class="text-body-small text-muted-foreground">${p.f.learners.length} learner${p.f.learners.length === 1 ? '' : 's'}</span></span>
     <span class="badge badge-${p.badge[0]}">${esc(p.badge[1])}</span>${icon('chevron')}</button></li>`).join('')}</ul>` : `<p class="text-body-small">No ${tab === 'all' ? '' : tab + ' '}priorities in your latest results.</p>`}
  </div>`;
 }
 const INSIGHT = {support:'support', evidence:'evidence', extension:'extend'};
 function focusCallout(p) {
 if(!p)return '';
 const act=p.f.action.follow?`<button type="button" class="btn" data-focus-follow>Create follow-up</button>`:`<a class="btn" href="${esc(p.f.action.href)}">${esc(p.f.action.label)}</a>`;
 return `<section class="card rh-focus" aria-labelledby="rh-focus-title"><div><span class="text-body-small">Recommended next step</span><h3 class="text-body-base font-semibold" id="rh-focus-title">${esc(p.title)}</h3></div><div class="text-body-small"><strong>${p.f.learners.length} learners</strong><p>${esc(p.f.why)}</p></div><span class="badge badge-${p.badge[0]}">${esc(p.badge[1])}</span>${act}</section>`;
 }
 function followProgress() {
  const rows = classes.filter(c=>c.name===state.ovCls).flatMap(c => standardsOf(c.name).filter(s => s.list.length > 1).map(s => ({c, s, first:s.list[0], M:analysisOf(s.latest.id)})))
   .sort((a, b) => dateOf(b.s.latest) - dateOf(a.s.latest)).slice(0, 2);
  const track = (a, z) => `<svg class="rh-track" viewBox="0 0 120 16" aria-hidden="true"><line class="rh-track-base" x1="6" x2="114" y1="8" y2="8"/><line class="rh-track-fill" x1="${(6 + a * 1.08).toFixed(1)}" x2="${(6 + z * 1.08).toFixed(1)}" y1="8" y2="8"/><circle class="rh-track-from" cx="${(6 + a * 1.08).toFixed(1)}" cy="8" r="5"/><circle class="rh-track-to" cx="${(6 + z * 1.08).toFixed(1)}" cy="8" r="6"/></svg>`;
  return `<div class="rh-ov-head"><h2 class="text-subheading font-semibold" id="rh-follow-title">Follow-up progress</h2><div class="rh-reference-legend text-body-small"><span>Before</span><span>Follow-up</span></div></div>
   ${rows.length ? `<ul class="rh-follow-list" role="list">${rows.map(({c, s, first, M}) => { const prof = M ? M.learners.filter(l => l.group === 'extend' && l.scoredMax > 0).length : 0, total = M ? M.learners.length : 0;
    return `<li class="card"><a class="card-content rh-follow" href="${esc(calendar().results.href(s.latest))}" aria-label="${esc(s.name)}, ${esc(c.name)}: ${first.pct}% to ${s.latest.pct}%. View results">
     <span class="item-media-icon rh-progress-icon">${icon('chart')}</span><div class="rh-follow-text"><span class="text-body-base font-semibold">${esc(s.name)}</span><span class="text-body-small text-muted-foreground">${esc(c.name)}</span>
     </div><div class="rh-follow-metrics"><div class="rh-reference-values"><span class="badge badge-info">${first.pct}%</span><span class="badge badge-success">${s.latest.pct}%</span></div>${track(first.pct, s.latest.pct)}<div class="rh-reference-axis"><span>0%</span><span>100%</span></div></div>${icon('chevron')}</a></li>`; }).join('')}</ul>`
   : '<p class="text-body-small">No Standard has a follow-up result in this range yet.</p>'}`;
 }
 // Learners affected by the focused priority, with their latest score and change against their earlier results.
 function affected(p) {
  if (!p) return '';
  const earlier = classResults(p.cls).slice(1).map(a => eventOf(a.id));
  const rows = p.f.learners.map(l => { const past = earlier.map(e => scoreOf(e, l.name)).filter(v => v != null);
   return {l, change:past.length ? l.pct - Math.round(past.reduce((s, v) => s + v, 0) / past.length) : null}; }).sort((a, b) => (a.change ?? 0) - (b.change ?? 0) || a.l.pct - b.l.pct);
  return `<div class="rh-ov-head"><h2 class="text-subheading font-semibold" id="rh-aff-title">Learners affected</h2></div>
   <div class="rh-affected-labels"><span class="rh-affected-name-label">Learner</span><span class="rh-affected-score">Latest score</span><span class="rh-affected-score" title="Change from average of earlier results (percentage points)">Change (pp)</span></div><div class="rh-affected-list">${rows.slice(0, 3).map(({l, change}) => `<a class="card rh-affected-card" href="${esc(RA().resultsUrl(p.M, {learner:l.name}))}"><span class="card-content rh-affected-row">${avatar(l.name)}<span class="text-body-base font-semibold">${esc(l.name)}</span><span class="text-body-small rh-affected-score"><strong>${l.pct}%</strong></span>${pp(change)}</span></a>`).join('')}</div>
   ${rows.length > 3 ? `<a class="btn btn-ghost rh-ov-link" href="${esc(RA().resultsUrl(p.M, {insight:INSIGHT[p.group], skill:p.f.action.key || ''}))}">View all ${rows.length}${icon('arrow')}</a>` : ''}`;
 }
 function classPicker() {
  const cards = classCards(), cur = cards.find(x => x.c.name === state.ovCls) || cards.find(x => x.c.name === 'Grade 6A') || cards[0];
  state.ovCls = cur.c.name;
  const tone = x => /support/.test(x.label) ? 'badge-destructive' : /evidence/.test(x.label) ? 'badge-warning' : /underchallenged|extension/.test(x.label) ? 'badge-info' : 'badge-success';
  return {cards, cur, html:`<div class="dropdown rh-class-pick"><button type="button" class="btn btn-ghost rh-class-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="rh-class-menu" data-class-menu aria-label="Class: ${esc(cur.c.name)}, ${esc(cur.label)}. Change class"><span class="text-subheading font-semibold">${esc(cur.c.name)}</span>${icon('chevronsUpDown')}</button>
   <div class="menu rh-class-menu" id="rh-class-menu" role="menu" aria-label="Classes, most need first" hidden>${cards.map(x => `<button type="button" class="menu-item" role="menuitemradio" aria-checked="${x === cur}" data-ov-class-pick="${esc(x.c.name)}"><span class="rh-class-menu-name">${esc(x.c.name)}</span><span class="badge ${tone(x)}">${esc(x.label)}</span></button>`).join('')}</div></div>`};
 }
 let prioList = [];
 function standardsPanel(name) {
  const rows = standardsOf(name).filter(s => !state.ovRes || s.list.some(a => a.id === state.ovRes));
  return rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Standard</th><th class="num">Score</th><th>Evidence finding</th><th>Learners</th><th></th></tr></thead><tbody>${rows.map(s => {
   const a = state.ovRes ? s.list.find(a => a.id === state.ovRes) : s.latest, M = analysisOf(a.id);
   const f = M && RA().findings(M, M.learners).find(f => (f.kind === 'support' || f.kind === 'evidence') && f.std && f.std.split(', ').includes(s.code));
   return `<tr><td>${esc(s.name)}</td><td class="num">${a.pct}%</td><td>${f ? `<span class="badge badge-${f.kind === 'support' ? 'destructive' : 'secondary'}">${f.kind === 'support' ? 'Needs support' : 'Insufficient evidence'}</span>` : 'Review evidence'}</td><td>${f ? f.learners.length : '-'}</td><td><a class="btn btn-ghost btn-sm" href="${esc(calendar().results.href(a))}">Review evidence ${icon('arrow')}</a></td></tr>`;
  }).join('')}</tbody></table></div>` : empty('No standards in this range', 'Select another assessment or date range.');
 }
 function overview() {
  if(!RA())return empty('Results are loading','Try again in a moment.');
  const pick=classPicker(), name=pick.cur.c.name, list=inRange(name);
  if(state.ovRes&&!list.some(a=>a.id===state.ovRes))state.ovRes='';
  prioList=allPriorities(name);
  const focus=prioList.find(p=>p.id===state.prio)||prioList[0];
  return `<div class="rh-ov2 rh-reference-results"><section class="rh-reference-chart" aria-label="Class performance"><div class="rh-reference-class-heading">${pick.html}${classCards().filter(x=>x.sup).length ? `<span class="badge badge-info">${classCards().filter(x=>x.sup).length} classes need attention</span>` : ''}</div><div class="rh-growth" data-growth>${growthChart(name)}</div>${focusCallout(focus)}</section><div class="rh-reference-panels"><section class="card" data-prio-card>${prioritiesCard(prioList,focus)}</section><section class="card">${followProgress()}</section></div></div>`;
 }
 function setOvCut(root, v) {
  if (!ovM) return;
  state.ovCut = Math.max(0, Math.min(100, Math.round(v)));
  const cut = state.ovCut, svg = root.querySelector('[data-ov-svg]');
  svg?.querySelector('[data-ov-line]')?.setAttribute('transform', `translate(0 ${ovY(cut)})`);
  const label = svg?.querySelector('[data-ov-line-label]'); if (label) label.textContent = cut + '%';
  svg?.querySelectorAll('.rh-perf-bar').forEach(r => { const p = Number(r.dataset.v); r.classList.toggle('is-selected', state.ovDir === 'above' ? p >= cut : p <= cut); });
  const input = root.querySelector('[data-ov-cut-input]'); if (input && document.activeElement !== input) input.value = cut;
  const countEl = root.querySelector('[data-ov-count]'); if (countEl) countEl.textContent = ovCountText(ovM);
  clearTimeout(setOvCut.t);
  setOvCut.t = setTimeout(() => {
   [['[data-ov-actions]', ovSide]].forEach(([sel, fn]) => { const box = root.querySelector(sel); if (box) box.innerHTML = fn(ovM); });
  }, 80);
 }

 // ---------- Classes ----------
 const progressCell = pct => `<div class="rh-progress"><div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${pct}% at or above benchmark"><div class="progress-indicator" style="--value:${pct}%"></div></div><span class="rh-progress-value">${pct}%</span></div>`;
 const changeCell = n => `<span class="rh-trend">${icon(n > 0 ? 'trendUp' : n < 0 ? 'trendDown' : 'minus', n > 0 ? 'icon-success' : n < 0 ? 'icon-destructive' : '')}${signed(n)}</span>`;
 const classHref = name => `CAP-T13-Results.dc.html?tab=classes&class=${encodeURIComponent(name)}`;

 function classList() {
  const results = assessmentsFor();
  const list = classesFor();
  return `<section class="results-hub-section" aria-labelledby="rh-classes-title">
   <h2 class="text-body-base font-semibold rh-heading-count" id="rh-classes-title">Class performance${count(list.length)}</h2>
   <div class="table-wrap"><table class="table"><thead><tr><th>Class</th><th class="num">Learners</th><th>At or above benchmark</th><th class="num">Change</th><th class="num">Below benchmark</th><th class="num">Assessments</th></tr></thead><tbody>
   ${list.map(c => {
    const pct = Math.round(c.at / c.total * 100);
    return `<tr class="row-link"><td><a href="${esc(classHref(c.name))}" data-open-class="${esc(c.name)}">${esc(c.name)}</a></td><td class="num">${c.total}</td><td>${progressCell(pct)}</td><td class="num">${changeCell(c.change)}</td><td class="num">${c.total - c.at}</td><td class="num">${results.filter(a => a.cls === c.name).length}</td></tr>`;
   }).join('')}
   </tbody></table></div>
  </section>`;
 }

 function classDetail(c) {
  const results = assessmentsFor().filter(a => a.cls === c.name).sort((a, b) => a.pct - b.pct);
  const below = c.total - c.at;
  const belowResults = results.filter(a => a.pct < BENCHMARK).length;
  const low = lowestStandard(results);
  const pct = Math.round(c.at / c.total * 100);
  const learners = eventRoster().filter(l => l.cls === c.name).sort((a, b) => a.avg - b.avg);
  return `<div class="rh-class">
   <div class="rh-class-head">
    <a class="btn btn-ghost btn-sm rh-back" href="CAP-T13-Results.dc.html?tab=classes" data-back-classes>${icon('chevronLeft')}All classes</a>
    <h2 class="rh-class-title"><span class="dropdown">
     <button type="button" class="btn btn-ghost btn-heading" id="rh-class-switch" aria-haspopup="menu" aria-expanded="false" aria-controls="rh-class-menu"><span>${esc(c.name)}</span>${icon('chevronsUpDown')}</button>
     <span class="menu" role="menu" id="rh-class-menu" aria-labelledby="rh-class-switch" hidden>${classesFor().map(o => `<button type="button" class="menu-item${o.name === c.name ? ' font-semibold' : ''}" role="menuitemradio" aria-checked="${o.name === c.name}" tabindex="-1" data-open-class="${esc(o.name)}">${esc(o.name)}${o.name === c.name ? icon('check', 'menu-item-check') : ''}</button>`).join('')}</span>
    </span></h2>
    <p class="od-hero-status rh-class-status"><span class="text-body-small font-semibold text-foreground">${c.total} learners</span><span class="badge ${pct >= BENCHMARK ? 'badge-success' : 'badge-destructive'}">${pct >= BENCHMARK ? 'Above' : 'Below'} benchmark at ${pct}%</span></p>
   </div>
   <div class="od-res-snap">
    <div class="od-res-main">
     <section class="card" aria-labelledby="rh-perf-title-${esc(slugOf(c.name))}" data-perf="${esc(c.name)}">${perfCard(c.name)}</section>
     ${nextSteps(c, results)}
     <section class="card" aria-labelledby="rh-class-learners-title" data-class-learners="${esc(c.name)}">${classLearners(c, learners)}</section>
    </div>
    <div class="od-res-side">
     <aside class="od-res-summary" aria-labelledby="rh-class-sum-title">
      <h3 class="od-res-summary-title" id="rh-class-sum-title">${periodLabel()}</h3>
      ${statRow(below ? 'destructive' : 'success', 'Learners below benchmark', share(below, c.total), `${below} of ${c.total} learners`)}
      ${statRow(belowResults ? 'destructive' : 'success', 'Results below benchmark', share(belowResults, results.length), `${belowResults} of ${results.length} assessments`)}
      ${statRow(c.change >= 0 ? 'success' : 'destructive', 'Change in class result', signed(c.change), `Since ${state.period === 'week' ? 'last week' : 'last month'}`)}
      ${low ? statRow(low.pct >= BENCHMARK ? 'success' : 'destructive', 'Lowest scoring standard', low.pct + '%', low.code) : ''}
     </aside>
     <section class="card" aria-labelledby="rh-class-assess-title" data-class-assess="${esc(c.name)}">${classAssessments(c)}</section>
    </div>
   </div>
  </div>`;
 }

 // ---------- A class's assessments (9 Dec 2026) ----------
 // Every assessment given to the class, newest first: the latest five, the rest behind Show more. Each row shows the
 // class result and how many learners reached the benchmark; a row opens the result's detail and what to do next.
 const ASSESS_SHOWN = 5;
 const allResults = () => [...assessments(), ...(calendar().historyResults || []).map(a => ({...a, grade:a.cls.match(/\d/)[0], subject:subjectOf[a.skill]}))];
 const atBenchmark = event => event.scores.length - belowOn(event).length;
 function classAssessments(c) {
  const list = allResults().filter(a => a.cls === c.name && eventOf(a.id)).sort((a, b) => eventOf(b.id).date - eventOf(a.id).date);
  const shown = state.assessAll ? list : list.slice(0, ASSESS_SHOWN);
  const row = a => { const e = eventOf(a.id), at = atBenchmark(e);
   return `<li><a class="btn btn-ghost item rh-assess-row" href="${esc(calendar().results.href(a))}">
    <span class="item-content"><span class="text-body-small font-semibold">${esc(a.title)}</span><span class="text-body-small text-muted-foreground">${esc(a.date)} · ${at} of ${e.scores.length} at benchmark</span></span>
    <span class="badge ${a.pct >= BENCHMARK ? 'badge-success' : 'badge-destructive'}" aria-label="Class result ${a.pct}%">${a.pct}%</span>${icon('chevron')}</a></li>`; };
  return `<div class="card-content rh-class-card">
   <div><h3 class="text-body-base font-semibold rh-heading-count" id="rh-class-assess-title">Assessments${count(list.length)}</h3><p class="text-body-small text-muted-foreground">Class result and learners at the ${BENCHMARK}% benchmark. Open one for its next steps.</p></div>
   ${list.length ? `<ul class="item-group rh-assess-list" role="list">${shown.map(row).join('')}</ul>` : '<p class="text-body-small">No assessments have been given to this class yet.</p>'}
   ${list.length > ASSESS_SHOWN ? `<button type="button" class="btn btn-ghost btn-sm rh-card-link" data-assess-more aria-expanded="${Boolean(state.assessAll)}">${state.assessAll ? 'Show fewer' : `Show ${list.length - ASSESS_SHOWN} more`}</button>` : ''}
  </div>`;
 }
 // ---------- Learner performance chart (9 Dec 2026) ----------
 // Every learner as a bar, lowest to highest, from their marked responses on the class's assessments. A threshold line
 // (benchmark by default) selects everyone under it; the panel shows what that group struggles with, by standard and by
 // kind of item, and creates a follow-up for them. Sample data: items run easiest to hardest, so items 1-2 count as
 // recall and procedure, 3-4 as application and 5 as reasoning (a prototype rule, not item metadata).
 const CH = {w:800, h:240, l:44, r:12, t:12, b:20}; CH.ph = CH.h - CH.t - CH.b; CH.pw = CH.w - CH.l - CH.r;
 const slugOf = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');
 const KINDS = [['Recall and procedure', [0, 1]], ['Application in context', [2, 3]], ['Reasoning and multi-step', [4]]];
 const classEvents = cls => allResults().filter(a => a.cls === cls && eventOf(a.id)).map(a => ({a, e:eventOf(a.id)}));
 const groupPct = (event, names) => { const s = names.map(n => scoreOf(event, n)).filter(v => v != null); return s.length ? Math.round(s.reduce((t, v) => t + v, 0) / s.length) : null; };
 function eventRoster() {
  return classesFor().flatMap(c => {
   const list = classEvents(c.name);
   if (!list.length) return [];
   return list[0].e.scores.map(([name]) => {
    const s = list.map(({e}) => scoreOf(e, name)).filter(v => v != null);
    const avg = Math.round(s.reduce((t, v) => t + v, 0) / s.length);
    return {name, cls:c.name, grade:c.grade, avg, below:avg < BENCHMARK, done:s.length, taken:list.length};
   });
  });
 }
 const perfScope = key => eventRoster().filter(l => key === 'all' ? state.classFilter === 'all' || l.cls === state.classFilter : l.cls === key).sort((a, b) => a.avg - b.avg || a.name.localeCompare(b.name));
 const cutOf = key => state.cuts?.[key] ?? BENCHMARK;
 const yOf = v => (CH.t + CH.ph * (1 - v / 100)).toFixed(1);
 // What the selected learners struggle with: each assessment (standard) they took, and each kind of item.
 function struggles(sel) {
  const byClass = {}; sel.forEach(l => (byClass[l.cls] ||= []).push(l.name));
  const rows = Object.entries(byClass).flatMap(([cls, names]) => classEvents(cls).map(({a, e}) => ({a, names, pct:groupPct(e, names)}))).filter(r => r.pct != null).sort((x, y) => x.pct - y.pct);
  const kinds = KINDS.map(([label, idx]) => { let got = 0, max = 0;
   Object.entries(byClass).forEach(([cls, names]) => classEvents(cls).forEach(({e}) => e.scores.forEach(([n, m]) => { if (!names.includes(n)) return; idx.forEach(k => { got += m[k]; max += e.questions[k].marks || 2; }); })));
   return {label, pct:max ? Math.round(got / max * 100) : null}; }).sort((x, y) => x.pct - y.pct);
  return {rows, kinds};
 }
 const meter = (pct, label) => `<div class="rh-meter"><span class="text-body-small rh-meter-label">${label}</span>${progressCell(pct).replace(`aria-label="${pct}% at or above benchmark"`, `aria-label="${esc(label.replace(/<[^>]+>/g, ''))}: ${pct}%"`)}</div>`;
 function perfPanel(key) {
  const cut = cutOf(key), all = perfScope(key), sel = all.filter(l => l.avg < cut);
  if (!sel.length) return `<p class="text-body-small">No learners are under ${cut}%. Drag the line up to select learners.</p>`;
  const {rows, kinds} = struggles(sel), top = rows[0];
  const multi = new Set(sel.map(l => l.cls)).size > 1;
  const follow = r => { const names = r.names; return `data-follow-up="${esc(r.a.id)}" data-follow-up-group="${esc(names.join('|'))}" data-follow-up-cut="${cut}"`; };
  return `<div class="rh-perf-sel">
    <div><p class="text-body-base font-semibold">${sel.length} learner${sel.length === 1 ? '' : 's'} under ${cut}%</p><p class="text-body-small text-muted-foreground">${sel.length} of ${all.length}${multi ? ' across ' + new Set(sel.map(l => l.cls)).size + ' classes' : ''}. Weakest: ${esc(top.a.title)} (${esc(top.a.standard)}${multi ? ', ' + esc(top.a.cls) : ''}) at ${top.pct}%.</p></div>
    <button type="button" class="btn" ${follow(top)}>Create follow-up for ${top.names.length === sel.length ? 'these' : 'the'} ${top.names.length} learner${top.names.length === 1 ? '' : 's'}${multi ? ' in ' + esc(top.a.cls) : ''}</button>
   </div>
   <div class="rh-perf-why">
    <section aria-labelledby="rh-why-std-${esc(slugOf(key))}"><h4 class="text-body-small font-semibold" id="rh-why-std-${esc(slugOf(key))}">By standard, lowest first</h4>
     <ul class="rh-why-list" role="list">${rows.slice(0, 6).map(r => `<li class="rh-why-row">${meter(r.pct, `<span class="font-semibold">${esc(r.a.standard)}</span> ${esc(r.a.title)}${multi ? ', ' + esc(r.a.cls) : ''}`)}<button type="button" class="btn btn-ghost btn-sm" ${follow(r)} aria-label="Create follow-up on ${esc(r.a.title)} for ${r.names.length} learners">Follow up</button></li>`).join('')}</ul></section>
    <section aria-labelledby="rh-why-kind-${esc(slugOf(key))}"><h4 class="text-body-small font-semibold" id="rh-why-kind-${esc(slugOf(key))}">By kind of item</h4>
     <ul class="rh-why-list" role="list">${kinds.map(k => `<li class="rh-why-row">${meter(k.pct, esc(k.label))}</li>`).join('')}</ul>
     <p class="text-body-small text-muted-foreground">${kinds[0].pct < 50 ? `Weakest on ${esc(kinds[0].label.toLowerCase())}.` : 'No kind of item is under half marks.'}</p></section>
   </div>`;
 }
 function perfCard(key) {
  const all = perfScope(key), cut = cutOf(key), n = all.length, id = slugOf(key);
  const events = key === 'all' ? null : classEvents(key).length;
  if (!n) return `<div class="card-content"><p class="text-body-small">No marked results yet.</p></div>`;
  const bw = CH.pw / n;
  const bars = all.map((l, i) => `<rect class="rh-perf-bar${l.avg < cut ? ' is-selected' : ''}" data-v="${l.avg}" x="${(CH.l + i * bw + bw * .15).toFixed(1)}" y="${yOf(l.avg)}" width="${(bw * .7).toFixed(1)}" height="${(CH.ph * l.avg / 100).toFixed(1)}" rx="2"><title>${esc(l.name)}${key === 'all' ? ', ' + esc(l.cls) : ''}: ${l.avg}%</title></rect>`).join('');
  const grid = [0, 25, 50, 75, 100].map(v => `<line class="rh-perf-grid" x1="${CH.l}" x2="${CH.w - CH.r}" y1="${yOf(v)}" y2="${yOf(v)}"/><text class="rh-perf-axis" x="${CH.l - 8}" y="${yOf(v)}" dy="4" text-anchor="end">${v}%</text>`).join('');
  return `<div class="card-content rh-perf">
   <div class="rh-perf-head"><div><h3 class="text-body-base font-semibold" id="rh-perf-title-${esc(id)}">Learner performance</h3>
    <p class="text-body-small text-muted-foreground">Each bar is a learner's average${events ? ' across ' + events + ' assessment' + (events === 1 ? '' : 's') : ' across their class assessments'}, lowest to highest. Drag the line to choose who needs a follow-up.</p></div>
    <p class="text-body-small rh-perf-key"><span class="rh-perf-swatch is-selected" aria-hidden="true"></span>Under the line<span class="rh-perf-swatch" aria-hidden="true"></span>At or above</p></div>
   <svg class="rh-perf-svg" data-perf-svg viewBox="0 0 ${CH.w} ${CH.h}" role="img" aria-label="${n} learners sorted by average score, from ${all[0].avg}% to ${all[n - 1].avg}%. ${all.filter(l => l.avg < cut).length} are under ${cut}%.">
    ${grid}<line class="rh-perf-bench" x1="${CH.l}" x2="${CH.w - CH.r}" y1="${yOf(BENCHMARK)}" y2="${yOf(BENCHMARK)}"/>${bars}
    <g class="rh-perf-cut" data-perf-line transform="translate(0 ${yOf(cut)})"><line x1="${CH.l}" x2="${CH.w - CH.r}" y1="0" y2="0"/><rect class="rh-perf-hit" x="${CH.l}" y="-10" width="${CH.pw}" height="20"/><circle cx="${CH.w - CH.r - 6}" cy="0" r="6"/></g>
   </svg>
   <label class="rh-perf-slider"><span class="text-body-small font-semibold">Follow-up line <span data-perf-cut-value>${cut}%</span></span><input class="slider" type="range" min="0" max="100" step="1" value="${cut}" data-perf-cut aria-label="Follow-up line: select learners scoring under this percentage" aria-valuetext="${cut}%"></label>
   <div class="rh-perf-panel" data-perf-panel aria-live="polite">${perfPanel(key)}</div>
  </div>`;
 }
 function setCut(card, v) {
  if (!card) return;
  const key = card.dataset.perf; (state.cuts ||= {})[key] = v;
  card.querySelector('[data-perf-line]')?.setAttribute('transform', `translate(0 ${yOf(v)})`);
  card.querySelectorAll('.rh-perf-bar').forEach(r => r.classList.toggle('is-selected', Number(r.dataset.v) < v));
  const input = card.querySelector('[data-perf-cut]'); if (input && Number(input.value) !== v) input.value = v; input?.setAttribute('aria-valuetext', v + '%');
  const label = card.querySelector('[data-perf-cut-value]'); if (label) label.textContent = v + '%';
  clearTimeout(card._t); card._t = setTimeout(() => { card.querySelector('[data-perf-panel]').innerHTML = perfPanel(key); }, 60);
 }

 // ---------- Next steps (9 Dec 2026) ----------
 // For each focus area below benchmark (an assessment's standard), a next step: what the likely cause is, and a follow-up
 // test that checks it. Prototype rule on the sample scores, where items run from easiest to hardest:
 //  - Skill: even the two easiest items average under half marks, so the skill itself isn't secure yet.
 //  - Misconceptions: most marked answers get partial credit (1 of 2), so learners start right but go wrong part way.
 //  - Difficulty: the easier items are fine and marks fall away on the harder ones.
 const CAUSES = {
  skill:{label:'Skill not yet secure', badge:'badge-destructive', purpose:'understand', dok:1, why:'Even the easiest items average under half marks.', aim:'Reteach the basics, then check the core skill with DOK 1 items.'},
  misconceptions:{label:'Misconceptions', badge:'badge-warning', purpose:'gaps', dok:2, why:'Most answers earn partial credit: learners start right, then go wrong part way.', aim:'Check which errors remain with items that explain common mistakes.'},
  difficulty:{label:'Harder items', badge:'badge-info', purpose:'solve', dok:2, why:'The easier items are secure; marks fall away on the harder ones.', aim:'Practise multi-step problems, then check them with DOK 2 items.'}
 };
 const eventOf = id => [...(calendar().resultEvents || []), ...(calendar().historyEvents || [])].find(e => e.id === id);
 function diagnose(event, names) {
  const rows = event.scores.filter(([name]) => !names || names.includes(name));
  if (!rows.length) return null;
  const items = event.questions.length, mastery = k => rows.reduce((t, [, m]) => t + m[k], 0) / rows.length / (event.questions[k].marks || 2);
  const easy = (mastery(0) + mastery(1)) / 2;
  let partial = 0, marked = 0; rows.forEach(([, m]) => m.forEach(x => { if (x > 0) marked++; if (x === 1) partial++; }));
  const cause = easy < .5 ? 'skill' : marked && partial / marked >= .8 ? 'misconceptions' : 'difficulty';
  return {cause, easy:Math.round(easy * 100), hard:Math.round(mastery(items - 1) * 100)};
 }
 const scoreOf = (event, name) => { const row = event.scores.find(([n]) => n === name); const max = event.questions.reduce((t, q) => t + q.marks, 0); return row ? Math.round(row[1].reduce((t, m) => t + m, 0) / max * 100) : null; };
 const belowOn = event => event.scores.filter(([name]) => scoreOf(event, name) < BENCHMARK).map(([name]) => name);
 function followUpSentence(result, cause, who, single) {
  const topic = result.title.charAt(0).toLowerCase() + result.title.slice(1) + ' (' + result.standard + ')';
  return {skill:`Check whether ${who} ${single ? 'is' : 'are'} secure with ${topic} after reteaching the basics.`,
   misconceptions:`Find where ${who} ${single ? 'goes' : 'go'} wrong with ${topic}, and which misconceptions remain.`,
   difficulty:`Check whether ${who} can apply ${topic} to harder, multi-step problems.`}[cause];
 }
 // Create follow-up: the intent, subject, grade, learner group and source assessment go to Test setup, which recommends
 // tests for the gap at the right difficulty and leaves out items these learners have already seen.
 function startFollowUp(resultId, learner, group, cut) {
  const result = allResults().find(a => a.id === resultId), event = eventOf(resultId);
  if (!result || !event) return;
  const learners = learner ? [learner] : group || belowOn(event), d = (learner && diagnose(event, learners)) || diagnose(event);
  const who = learner ? learner : group ? `the ${group.length} ${result.cls} learners ${cut != null && cut !== BENCHMARK ? 'scoring under ' + cut + '%' : 'below benchmark'}` : result.cls + ' learners';
  const followUp = {text:followUpSentence(result, d.cause, who, Boolean(learner)), cause:d.cause, causeLabel:CAUSES[d.cause].label, aim:CAUSES[d.cause].aim, dok:CAUSES[d.cause].dok,
   purpose:CAUSES[d.cause].purpose, grade:event.grade, subject:event.subject, standard:result.standard, cls:result.cls, learners,
   sourceId:result.id, sourceTitle:result.title, sourcePct:learner ? scoreOf(event, learner) ?? result.pct : group ? groupPct(event, group) ?? result.pct : result.pct, seenItems:event.questions.map(q => q.id), createdAt:new Date().toISOString()};
  try { localStorage.setItem('capFollowUpV1', JSON.stringify(followUp)); } catch {}
  const q = new URLSearchParams({create:'scratch', title:'Follow-up: ' + result.title, subject:event.subject, grade:event.grade, followup:'1', returnTo:'CAP-T13-Results.dc.html'+location.search+location.hash});
  location.assign('CAP-T04-Setup.dc.html?' + q.toString());
 }
 function nextSteps(c, results) {
  const weak = results.filter(a => a.pct < BENCHMARK && eventOf(a.id));
  const rows = weak.map(a => {
   const event = eventOf(a.id), names = belowOn(event), d = diagnose(event), cause = CAUSES[d.cause];
   return `<li class="item rh-next-step">
    <div class="item-content"><span class="rh-next-step-title"><span class="text-body-base font-semibold">${esc(a.title)}</span><span class="badge ${cause.badge}">${esc(cause.label)}</span></span>
     <span class="text-body-small">${a.pct}% class result, ${names.length} of ${event.scores.length} learners below benchmark on ${esc(a.standard)}. ${esc(cause.why)}</span>
     <span class="item-description">Next step: ${esc(cause.aim)}</span></div>
    <div class="item-actions"><a class="btn btn-outline btn-sm" href="${esc(calendar().results.href(a) + '&insight=support')}">View support</a></div>
   </li>`;
  }).join('');
  if (!weak.length) return '';
  return `<section class="card" aria-labelledby="rh-next-title"><div class="card-content rh-next-steps">
   <div><h3 class="text-body-base font-semibold rh-heading-count" id="rh-next-title">Next steps${count(weak.length)}</h3><p class="text-body-small text-muted-foreground">Focus areas below benchmark, the likely cause, and a follow-up test to check it.</p></div>
   ${weak.length ? `<ul class="item-group item-group-divided" role="list">${rows}</ul>` : `<p class="text-body-small">Every assessment is at or above benchmark ${state.period === 'week' ? 'this week' : 'this month'}. No follow-up is needed.</p>`}
  </div></section>`;
 }
 // A learner below benchmark gets a follow-up on their lowest result in the class (their own score where the sample has it).
 function learnerFollowUp(l) {
  if (!l.below) return '';
  const own = assessmentsFor().filter(a => a.cls === l.cls && eventOf(a.id)).map(a => ({a, score:scoreOf(eventOf(a.id), l.name) ?? a.pct})).sort((x, y) => x.score - y.score)[0];
  return own ? `<button type="button" class="btn btn-ghost btn-sm" data-follow-up="${esc(own.a.id)}" data-follow-up-learner="${esc(l.name)}" aria-label="Create follow-up for ${esc(l.name)} on ${esc(own.a.title)}">Create follow-up</button>` : '';
 }

 // 9 Dec 2026: the class's learners sit in one card with All / On track / Below benchmark. Below benchmark offers one
 // assessment for the whole group, aimed at the class's lowest focus area (the follow-up flow above).
 const weakestResult = c => assessmentsFor().filter(a => a.cls === c.name && eventOf(a.id)).sort((a, b) => a.pct - b.pct)[0];
 function classLearners(c, all) {
  const below = all.filter(l => l.below), on = all.filter(l => !l.below);
  const views = [['all', 'All', all], ['on', 'On track', on], ['below', 'Below benchmark', below]];
  const [, , rows] = views.find(([k]) => k === state.clsStatus) || views[0];
  const target = weakestResult(c);
  const banner = state.clsStatus === 'below' && below.length && target ? `<div class="alert alert-warning rh-class-gap" role="note">
    <div class="rh-class-gap-text"><span class="text-body-base font-semibold">${below.length} learner${below.length === 1 ? ' is' : 's are'} below benchmark</span>
     <span class="text-body-small">Create one assessment for them, aimed at the class's lowest focus area: ${esc(target.title)} (${esc(target.standard)}, ${target.pct}%).</span></div>
    <button type="button" class="btn btn-sm" data-follow-up="${esc(target.id)}" data-follow-up-group="${esc(below.map(l => l.name).join('|'))}">Create assessment to address this</button>
   </div>` : '';
  return `<div class="card-content rh-class-card">
   <div class="rh-class-learners-head"><h3 class="text-body-base font-semibold rh-heading-count" id="rh-class-learners-title">Learners${count(all.length)}</h3>
    <div class="tabs-list" role="group" aria-label="Show learners">${views.map(([k, label, list]) => `<button type="button" class="tab" aria-pressed="${state.clsStatus === k}" data-class-status="${k}">${label}${count(list.length)}</button>`).join('')}</div></div>
   ${banner}
   ${rows.length ? learnerTable(rows, false, state.clsStatus === 'below') : `<p class="text-body-small text-muted-foreground">${state.clsStatus === 'below' ? 'No learners are below benchmark.' : 'No learners are on track yet.'}</p>`}
  </div>`;
 }

 // ---------- Learners ----------
 const statusBadge = l => `<span class="badge badge-${l.below ? 'destructive' : 'success'}">${l.below ? 'Below benchmark' : 'On track'}</span>`;
 function learnerNeed(l) {
  const a = classResults(l.cls).find(a => scoreOf(eventOf(a.id), l.name) != null);
  const M = a && analysisOf(a.id), learner = M?.learners.find(x => x.name === l.name);
  if (!learner) return '<span class="badge badge-secondary">Insufficient evidence</span>';
  const gap = M.skills.find(sk => learner.by[sk.key]?.status === 'support'), missing = M.skills.find(sk => learner.by[sk.key]?.status === 'evidence');
  return gap ? `<span class="badge badge-destructive">Needs support</span><div class="text-body-small">${esc(gap.name)}</div>` : missing ? `<span class="badge badge-secondary">Insufficient evidence</span><div class="text-body-small">${esc(missing.name)}</div>` : '<span class="badge badge-success">Proficiency demonstrated</span>';
 }
 function learnerHref(l) { const a = classResults(l.cls).find(a => scoreOf(eventOf(a.id), l.name) != null); const M = a && analysisOf(a.id); return M ? RA().resultsUrl(M, {learner:l.name}) : classHref(l.cls); }
 function learnerTable(rows, withClass, withNext) {
  if (!rows.length) return '';
  return `<div class="table-wrap"><table class="table"><thead><tr><th>Learner</th>${withClass ? '<th>Class</th>' : ''}<th class="num">Assessments</th><th class="num">Average score</th><th>Learning need (latest result)</th>${withNext ? '<th><span class="sr-only">Next step</span></th>' : ''}</tr></thead><tbody>
  ${rows.map(l => `<tr><td><a class="results-hub-person rh-learner-link" href="${esc(learnerHref(l))}">${avatar(l.name,"sm")}${esc(l.name)}</a></td>${withClass ? `<td>${esc(l.cls)}</td>` : ''}<td class="num">${l.taken ? `${l.done} of ${l.taken}` : (state.period === 'week' ? 'None this week' : 'None this month')}</td><td class="num">${l.avg}%</td><td>${learnerNeed(l)}</td>${withNext ? `<td class="num">${learnerFollowUp(l)}</td>` : ''}</tr>`).join('')}
  </tbody></table></div>`;
 }
 function learnerOverviewData(range) {
  return eventRoster().map(l => {
   const a = classResults(l.cls).find(a => (!range || dateOf(a) >= RANGES[range][1]) && scoreOf(eventOf(a.id), l.name) != null);
   const M = a && analysisOf(a.id), evidence = M?.learners.find(x => x.name === l.name);
   const group = evidence?.group || 'evidence';
   const latest = a ? scoreOf(eventOf(a.id), l.name) : null;
   const focus = M?.skills.find(sk => evidence?.by[sk.key]?.status === group);
   return {...l, group, latest, assessment:a?.title, focus:focus?.name, href:learnerHref(l), underchallenged:group === 'extend' && M?.uc};
  });
 }
 const learnerStatus = l => l.group === 'support' ? 'Needs support' : l.group === 'evidence' ? 'Insufficient evidence' : l.underchallenged ? 'Check extension readiness' : 'Proficiency demonstrated';
 function filteredLearners() {
  const q = state.query.toLowerCase().trim(), priority = {support:0,evidence:1,extend:2};
  return learnerOverviewData()
   .filter(l => state.classFilter === 'all' || l.cls === state.classFilter)
   .filter(l => state.status === 'all' || (state.status === 'below' ? l.group === 'support' : state.status === 'on' ? l.group === 'extend' : l.group === state.status))
   .filter(l => !q || `${l.name} ${l.cls}`.toLowerCase().includes(q))
   .sort((a,b) => priority[a.group]-priority[b.group] || (a.latest ?? 101)-(b.latest ?? 101) || a.name.localeCompare(b.name));
 }
 function learnerOverviewTable(rows) {
  return `<div class="table-wrap"><table class="table"><thead><tr><th>Learner</th><th>Class</th><th>Latest assessment</th><th class="num">Latest score</th><th>Learning need</th><th><span class="sr-only">View learner</span></th></tr></thead><tbody>
   ${rows.map(l => `<tr><td><a class="results-hub-person rh-learner-link font-semibold" href="${esc(l.href)}">${avatar(l.name,'sm')}${esc(l.name)}</a></td><td>${esc(l.cls)}</td><td>${esc(l.assessment || 'No scored assessment')}</td><td class="num">${l.latest == null ? 'Not scored' : `${l.latest}%`}</td><td><div class="rh-learner-need"><span class="badge badge-${l.group === 'support' ? 'destructive' : l.group === 'evidence' ? 'secondary' : l.underchallenged ? 'info' : 'success'}">${learnerStatus(l)}</span>${l.focus && l.group !== 'extend' ? `<span class="text-body-small text-muted-foreground">${esc(l.focus)}</span>` : ''}</div></td><td><a class="btn btn-ghost btn-sm" href="${esc(l.href)}" aria-label="View ${esc(l.name)}">View learner${icon('chevron')}</a></td></tr>`).join('')}
   </tbody></table></div>`;
 }
 function pagination(total) {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages <= 1) return '';
  return `<nav class="pagination rh-pagination" aria-label="Learner pages"><ul>
   <li><button type="button" class="btn btn-ghost pagination-prev" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>${icon('chevronLeft')}Previous</button></li>
   ${Array.from({length:pages}, (_, i) => `<li><button type="button" class="btn btn-ghost btn-icon pagination-link" data-page="${i + 1}" aria-label="Page ${i + 1}" aria-pressed="${state.page === i + 1}">${i + 1}</button></li>`).join('')}
   <li><button type="button" class="btn btn-ghost pagination-next" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>Next${icon('chevron')}</button></li>
  </ul></nav>`;
 }
 function learnerRows() {
  const rows = filteredLearners();
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  state.page = Math.min(state.page, pages);
  const slice = rows.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
  const status = `<p class="text-body-small text-muted-foreground" role="status" aria-live="polite">${rows.length} learner${rows.length === 1 ? '' : 's'}</p>`;
  if (!rows.length) return status + empty(state.query ? `No learners match “${state.query}”` : 'No learners match these filters', 'Try another name or clear the filters.', '<button type="button" class="btn btn-lg" data-clear-learners>Clear filters</button>');
  return status + learnerOverviewTable(slice) + pagination(rows.length);
 }
 function learnerGroups() {
  const all = allPriorities(state.learnerScope === 'all' ? '' : state.learnerScope, state.learnerRange);
  const representative = ['support','evidence','extension'].map(g => all.find(p => p.group === g)).filter(Boolean);
  return [...representative, ...all.filter(p => !representative.includes(p))].slice(0,3);
 }
 function learnerNeedsDashboard() {
  const rows = learnerOverviewData(state.learnerRange).filter(l => state.learnerScope === 'all' || l.cls === state.learnerScope);
  const groups = learnerGroups(), focus = groups.find(p => p.id === state.learnerGroup) || groups[0];
  const tones = {support:'var(--destructive)',evidence:'var(--chart-4)',extend:'var(--success)'};
  const labels = {support:'Needs support',evidence:'Insufficient evidence',extend:'Demonstrated proficiency'};
  const classRows = classes.filter(c => state.learnerScope === 'all' || c.name === state.learnerScope).map(c => ({name:c.name, learners:rows.filter(l => l.cls === c.name)}));
  const max = Math.max(1,...classRows.map(c=>c.learners.length));
  return `<section class="rh-needs-dashboard" aria-labelledby="rh-needs-title">
   <div class="rh-needs-toolbar"><h2 class="text-subheading font-semibold" id="rh-needs-title">Learner needs</h2><div class="results-hub-filters"><select class="select select-md" aria-label="Learner needs class" data-needs-class><option value="all">All classes</option>${classes.map(c=>`<option value="${esc(c.name)}" ${state.learnerScope===c.name?'selected':''}>${esc(c.name)}</option>`).join('')}</select><select class="select select-md" aria-label="Evidence date range" data-needs-range>${Object.entries(RANGES).map(([key,[label]])=>`<option value="${key}" ${state.learnerRange===key?'selected':''}>${label}</option>`).join('')}</select></div></div>
   <div class="rh-needs-grid">
    <section class="card"><div class="card-content rh-needs-chart"><h3 class="text-body-base font-semibold">Where attention is needed</h3>
    <ul class="chart-legend rh-needs-legend">${Object.keys(labels).map(g=>`<li><svg width="16" height="16" aria-hidden="true"><rect width="16" height="16" rx="3" fill="${tones[g]}" opacity=".65"/></svg>${labels[g]}</li>`).join('')}</ul>
    <div class="rh-needs-rows">${classRows.map(c=>{const sorted=c.learners.slice().sort((a,b)=>Object.keys(labels).indexOf(a.group)-Object.keys(labels).indexOf(b.group)); const counts=Object.keys(labels).map(g=>`${sorted.filter(l=>l.group===g).length} ${labels[g]}`).join(', ');return `<div class="rh-needs-row"><span class="text-body-small font-semibold">${esc(c.name)}</span><svg class="rh-needs-blocks" viewBox="0 0 ${max*18} 18" role="img" aria-label="${esc(c.name+': '+counts)}">${sorted.map((l,i)=>`<rect x="${i*18}" y="1" width="15" height="15" rx="2" fill="${tones[l.group]}" opacity=".65"><title>${esc(l.name+': '+labels[l.group])}</title></rect>`).join('')}</svg><span class="text-body-small">${sorted.length} learners</span></div>`;}).join('')}</div>
    <p class="text-body-small text-muted-foreground">Each square represents one learner. Based on latest scored evidence in this period.</p>
    ${focus ? `<div class="alert alert-info rh-needs-focus"><div><h3 class="text-body-base font-semibold">${esc(focus.title)}, ${focus.f.learners.length} learners</h3><p class="text-body-small">${esc(focus.f.why)}</p></div><div class="rh-needs-actions">${focus.f.action.follow ? `<button type="button" class="btn" data-needs-follow>${focus.f.action.label==='Follow support'?'Create follow-up':esc(focus.f.action.label)}</button>` : ''}<a class="btn btn-ghost" href="${esc(RA().resultsUrl(focus.M,{insight:INSIGHT[focus.group],skill:focus.f.action.key||''}))}">Review evidence${icon('arrow')}</a></div></div>` : ''}
    </div></section>
    <section class="card"><div class="card-content rh-needs-recommend"><h3 class="text-body-base font-semibold">Recommended groups</h3>${groups.length ? `<ul class="item-group item-group-divided rh-prio-list" role="list">${groups.map(p=>`<li><button type="button" class="btn btn-ghost rh-prio-pick${p===focus?' alert-info':''}" data-needs-pick="${esc(p.id)}" aria-pressed="${p===focus}"><span class="item-media-icon">${icon(ovIcon[p.f.kind])}</span><span class="rh-prio-text"><span class="text-body-base font-semibold">${esc(p.title)}</span><span class="text-body-small">${esc(p.cls)}, ${p.f.learners.length} learners</span><span class="text-body-small text-muted-foreground">${esc(p.f.why)}</span></span><span class="badge badge-${p.badge[0]}">${esc(p.badge[1])}</span></button></li>`).join('')}</ul>` : '<p class="text-body-small text-muted-foreground">No recommended groups in this period.</p>'}</div></section>
   </div></section>`;
 }
 function learners() {
  return `<section class="results-hub-section" aria-labelledby="rh-learners-title">
   ${learnerNeedsDashboard()}<div class="rh-needs-toolbar"><h2 class="text-subheading font-semibold rh-heading-count" id="rh-learners-title">All learners</h2>

   <div class="results-hub-filters">
    <div class="search search-md" role="search">${icon('search').replace('class="icon"', 'class="search-icon"')}<input type="search" class="input search-input" placeholder="Search learners" aria-label="Search learners" data-learner-search value="${esc(state.query)}" autocomplete="off"><span class="tooltip-wrap search-clear"><button class="btn btn-ghost btn-icon btn-sm" type="button" aria-label="Clear search">${icon('x')}</button><span class="tooltip" role="tooltip">Clear search</span></span></div>
    <select class="select select-md" aria-label="Class" data-learner-class><option value="all">All classes</option>${classes.map(c => `<option value="${esc(c.name)}" ${state.classFilter === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    <select class="select select-md" aria-label="Learning need" data-learner-status><option value="all" ${state.status === 'all' ? 'selected' : ''}>All learning needs</option><option value="below" ${state.status === 'below' ? 'selected' : ''}>Needs support</option><option value="evidence" ${state.status === 'evidence' ? 'selected' : ''}>Insufficient evidence</option><option value="on" ${state.status === 'on' ? 'selected' : ''}>Proficiency demonstrated</option></select>
   </div>
   </div><div class="rh-learner-results" data-learner-results>${learnerRows()}</div>
  </section>`;
 }

 // ---------- Page ----------
 function panel() {
  // 9 Dec 2026: Classes shows one class at a time (Class growth or Assessment performance); Learners lists every learner.
  return state.tab === 'learners' ? learners() : overview();
 }
 function render(root) {
  dimensions = dimensionsFor();
  // 1 Dec: no This week / This month toggle (the page shows this week); the task pills sit at the top right.
  const attn = state.tab === 'classes' && RA() ? classCards().filter(x => x.sup).length : 0;
  root.innerHTML = `<div class="rh-toolbar rh-page-title"><div><h1 class="text-heading font-semibold">Results</h1></div></div>
  <div class="rh-toolbar rh-page-tabs">
   <div class="tabs-list assessment-source-switcher od-cal-view" role="tablist" aria-label="Results views">${Object.entries(TABS).map(([key, label]) => `<button type="button" class="tab" role="tab" id="rh-tab-${key}" aria-controls="rh-panel" aria-selected="${state.tab === key}" tabindex="${state.tab === key ? 0 : -1}" data-tab="${key}">${label}</button>`).join('')}</div>
   ${pills()}
  </div>
  <div class="rh-panel od-results" id="rh-panel" role="tabpanel" aria-labelledby="rh-tab-${state.tab}">${panel()}</div>`;
 }

 function mount() {
  const root = document.querySelector('[data-results-hub]');
  if (!root || root.dataset.mounted) return;
  root.dataset.mounted = 'true';
  root.classList.add('od-overview');
  let keyboard = false;
  document.addEventListener('keydown', () => { keyboard = true; }, true);
  document.addEventListener('pointerdown', () => { keyboard = false; }, true);
  const syncUrl = push => {
   const url = new URL(location.href);
   url.searchParams.delete('view');
   ['tab', 'class'].forEach(k => url.searchParams.delete(k));
   if (state.tab !== 'classes') url.searchParams.set('tab', state.tab);
   if (state.tab === 'classes' && state.ovCls) url.searchParams.set('class', state.ovCls);
   history[push ? 'pushState' : 'replaceState']({tab:state.tab, cls:state.cls}, '', url);
  };
  const rerender = (focusSelector, push) => {
   render(root);
   if (push !== undefined) syncUrl(push);
   if (focusSelector) root.querySelector(focusSelector)?.focus({preventScroll:true, focusVisible:keyboard});
  };
  const go = (tab, cls = '', focus) => {
   state.tab = tab; state.cls = cls; state.page = 1;
   rerender(focus, true);
   if (cls) root.scrollIntoView({block:'start'});
  };
  render(root);
  syncUrl(false);
  // A review marked on another tab updates Ready to review here.
  window.addEventListener('storage', () => render(root));

  window.addEventListener('popstate', event => {
   const s = event.state || {};
   state.tab = TABS[s.tab] ? s.tab : 'classes'; state.cls = s.cls || '';
   render(root);
  });
  root.addEventListener('pointermove', event => {
   const line = event.target.closest('[data-line]');
   if (line) line.style.setProperty('--tip-x', (event.clientX - line.getBoundingClientRect().left) + 'px');
  });
  root.addEventListener('keydown', event => {
   const tab = event.target.closest('[role=tab][data-tab]');
   if (!tab) return;
   const keys = Object.keys(TABS), index = keys.indexOf(tab.dataset.tab);
   const step = {ArrowRight:1, ArrowLeft:-1}[event.key];
   const next = step ? (index + step + keys.length) % keys.length : event.key === 'Home' ? 0 : event.key === 'End' ? keys.length - 1 : null;
   if (next == null) return;
   event.preventDefault();
   go(keys[next], '', `#rh-tab-${keys[next]}`);
  });
  root.addEventListener('click', event => {
   const needsPick = event.target.closest('[data-needs-pick]'); if (needsPick) { state.learnerGroup = needsPick.dataset.needsPick; rerender('[data-needs-pick="'+CSS.escape(state.learnerGroup)+'"]'); return; }
   if (event.target.closest('[data-needs-follow]')) { const groups=learnerGroups(), p=groups.find(x=>x.id===state.learnerGroup)||groups[0]; if(p?.f.action.follow) RA().followUp(p.M,p.f.action.follow,p.f.action.key,p.f.learners.map(l=>l.name)); return; }
   const lower = event.target.closest('[data-lower-tab]'); if (lower) { state.lowerTab = lower.dataset.lowerTab; rerender(`[data-lower-tab="${state.lowerTab}"]`); return; }
   const ovCls = event.target.closest('[data-ov-cls]');
   if (ovCls) { state.ovCls = ovCls.dataset.ovCls; state.ovRes = ''; state.ovCut = 60; state.ovDir = 'below'; state.ovFresh = true; rerender(`[data-ov-cls="${CSS.escape(state.ovCls)}"]`); return; }
   const ovDir = event.target.closest('[data-ov-dir]');
   if (ovDir) { state.ovDir = ovDir.dataset.ovDir; root.querySelectorAll('[data-ov-dir]').forEach(b => b.setAttribute('aria-pressed', String(b === ovDir))); setOvCut(root, state.ovCut); return; }
   const ovFollow = event.target.closest('[data-ov-follow]');
   if (ovFollow && ovM) { const f = RA().findings(ovM, ovFollow.closest('[data-ov-scope]') ? ovM.learners : ovSelected(ovM)).find(x => x.id === ovFollow.dataset.ovFollow); if (f) RA().followUp(ovM, f.action.follow, f.action.key, f.learners.map(l => l.name)); return; }
   const pickCls = event.target.closest('[data-ov-class-pick]');
   if (pickCls) { state.ovCls = pickCls.dataset.ovClassPick; state.prioTab = 'all'; state.prio = ''; state.ovRes = ''; state.ovCut = 60; state.ovDir = 'below'; state.ovFresh = true; state.stdOff = new Set(); rerender('[data-class-menu]'); syncUrl(false); return; }
   const prioTab = event.target.closest('[data-prio-tab]');
   if (prioTab) { state.prioTab = prioTab.dataset.prioTab; const box = root.querySelector('[data-prio-card]'); const focus = prioList.find(p => p.id === state.prio) || prioList.find(p => p.cls === state.ovCls) || prioList[0]; box.innerHTML = prioritiesCard(prioList, focus); box.querySelector(`[data-prio-tab="${state.prioTab}"]`)?.focus(); return; }
   const prioPick = event.target.closest('[data-prio-pick]');
   if (prioPick) { const p = prioList.find(x => x.id === prioPick.dataset.prioPick); if (p) { state.prio = p.id; if (p.cls !== state.ovCls) { state.ovCls = p.cls; state.ovRes = ''; } const D=progressData(state.ovCls), codes=new Set(String(p.f.std||'').split(', ')), key=p.f.action?.key; const exact=D.series.filter(z=>z.code===key||z.name.toLowerCase()===p.title.toLowerCase()); const matches=exact.length?exact:D.series.filter(z=>codes.has(z.code)); if(matches.length){state.stdOff=new Set(D.series.filter(z=>!matches.includes(z)).map(z=>z.code));}else{state.stdOff=new Set();} rerender(`[data-prio-pick="${CSS.escape(p.id)}"]`); } return; }
   const focusFollow = event.target.closest('[data-focus-follow]');
   if (focusFollow) { const p = prioList.find(x => x.id === state.prio) || prioList.find(x => x.cls === state.ovCls) || prioList[0]; if (p) RA().followUp(p.M, p.f.action.follow, p.f.action.key, p.f.learners.map(l => l.name)); return; }
   const cmp = event.target.closest('[data-cmp]');
   if (cmp && !cmp.disabled) { state.cmp = !state.cmp; const box = root.querySelector('[data-growth]'); if (box) { box.innerHTML = growthChart(state.ovCls); box.querySelector('[data-cmp]')?.focus(); } return; }
   const prio = event.target.closest('[data-ov-prio]');
   if (prio) { const list = inRange(state.ovCls), M = list[0] && analysisOf(list[0].id); if (M) { const g = prio.dataset.ovPrio, f = RA().findings(M, M.learners); RA().followUp(M, g, prio.dataset.ovKey, (g === 'extend' ? f.find(x => x.kind === 'uc')?.learners || M.proficient : g === 'evidence' && M.inSkill('evidence', prio.dataset.ovKey).length ? M.inSkill('evidence', prio.dataset.ovKey) : M.learners).map(l => l.name)); } return; }
   const ovSideBtn = event.target.closest('[data-ov-side]');
   if (ovSideBtn && ovM) { state.ovSide = ovSideBtn.dataset.ovSide; const box = root.querySelector('[data-ov-actions]'); box.innerHTML = ovSide(ovM); box.querySelector(`[data-ov-side="${state.ovSide}"]`)?.focus(); return; }
   const ovOne = event.target.closest('[data-ov-one]');
   if (ovOne && ovM) { RA().followUp(ovM, ovOne.dataset.ovG, ovOne.dataset.ovKey, [ovOne.dataset.ovOne]); return; }
   const follow = event.target.closest('[data-follow-up]');
   if (follow) { startFollowUp(follow.dataset.followUp, follow.dataset.followUpLearner, follow.dataset.followUpGroup ? follow.dataset.followUpGroup.split('|') : undefined, follow.dataset.followUpCut ? Number(follow.dataset.followUpCut) : undefined); return; }
   if (event.target.closest('[data-assess-more]')) {
    state.assessAll = !state.assessAll;
    const box = root.querySelector('[data-class-assess]'), c = classesFor().find(x => x.name === box?.dataset.classAssess);
    if (c) { box.innerHTML = classAssessments(c); box.querySelector('[data-assess-more]')?.focus(); }
    return;
   }
   const view = event.target.closest('[data-class-status]');
   if (view) {
    state.clsStatus = view.dataset.classStatus;
    const box = root.querySelector('[data-class-learners]'), c = classesFor().find(x => x.name === box?.dataset.classLearners);
    if (c) { box.innerHTML = classLearners(c, eventRoster().filter(l => l.cls === c.name).sort((a, b) => a.avg - b.avg)); box.querySelector(`[data-class-status="${state.clsStatus}"]`)?.focus(); }
    return;
   }
   const t = event.target.closest('[data-tab], [data-period], [data-dim], [data-open-class], [data-back-classes], [data-view-below], [data-page], [data-clear-learners], [data-all-topics]');
   if (!t || t.disabled) return;
   if (t.hasAttribute('data-all-topics')) { state.allTopics = !state.allTopics; rerender('[data-all-topics]'); return; }
   if (t.dataset.tab) { if (t.dataset.tab !== state.tab || state.cls) go(t.dataset.tab, '', `#rh-tab-${t.dataset.tab}`); return; }
   if (t.dataset.period) { if (t.dataset.period !== state.period) { state.period = t.dataset.period; state.page = 1; rerender(`[data-period="${state.period}"]`); } return; }
   if (t.dataset.dim) { if (t.dataset.dim !== state.dim) { state.dim = t.dataset.dim; rerender('#od-res-group'); } return; }
   if (t.dataset.openClass) { event.preventDefault(); go('classes', t.dataset.openClass, '#rh-class-switch'); return; }
   if (t.hasAttribute('data-back-classes')) { event.preventDefault(); go('classes', '', '#rh-tab-classes'); return; }
   if (t.hasAttribute('data-view-below')) { state.status = 'below'; state.classFilter = 'all'; state.query = ''; go('learners', '', '[data-learner-status]'); return; }
   if (t.dataset.page) { state.page = Number(t.dataset.page); refreshLearners(); root.querySelector('#rh-learners-title')?.scrollIntoView({block:'start'}); return; }
   if (t.hasAttribute('data-clear-learners')) { state.query = ''; state.status = 'all'; state.classFilter = 'all'; state.page = 1; rerender('[data-learner-search]'); }
  });
  const refreshLearners = () => { const box = root.querySelector('[data-learner-results]'); if (box) box.innerHTML = learnerRows(); };
  // Threshold line: drag it on the chart, or use the slider under it; everyone below it is selected.
  let drag = null;
  const cutFrom = (svg, y) => { const r = svg.getBoundingClientRect(), py = (y - r.top) / r.height * CH.h; return Math.max(0, Math.min(100, Math.round((1 - (py - CH.t) / CH.ph) * 100))); };
  root.addEventListener('pointerdown', event => {
   const svg = event.target.closest('[data-perf-svg]');
   if (!svg) return;
   drag = svg; svg.setPointerCapture(event.pointerId); event.preventDefault();
   setCut(svg.closest('[data-perf]'), cutFrom(svg, event.clientY));
  });
  root.addEventListener('pointermove', event => { if (drag) setCut(drag.closest('[data-perf]'), cutFrom(drag, event.clientY)); });
  // Overview threshold: drag on the chart or type a percentage.
  let ovDrag = null;
  const ovCutFrom = (svg, y) => { const r = svg.getBoundingClientRect(), py = (y - r.top) / r.height * OV.h; return (1 - (py - OV.t) / OV.ph) * 100; };
  root.addEventListener('pointerdown', event => { const svg = event.target.closest('[data-ov-svg]'); if (!svg) return; ovDrag = svg; svg.setPointerCapture(event.pointerId); event.preventDefault(); setOvCut(root, ovCutFrom(svg, event.clientY)); });
  root.addEventListener('pointermove', event => { if (ovDrag) setOvCut(root, ovCutFrom(ovDrag, event.clientY)); });
  const endOv = () => { ovDrag = null; };
  root.addEventListener('pointerup', endOv); root.addEventListener('pointercancel', endOv);
  root.addEventListener('input', event => { if (event.target.matches('[data-ov-cut-input]') && event.target.value !== '') setOvCut(root, Number(event.target.value)); });
  const endDrag = () => { drag = null; };
  root.addEventListener('pointerup', endDrag); root.addEventListener('pointercancel', endDrag);
  root.addEventListener('input', event => { if (event.target.matches('[data-perf-cut]')) setCut(event.target.closest('[data-perf]'), Number(event.target.value)); });
  let timer;
  root.addEventListener('input', event => {
   if (!event.target.matches('[data-learner-search]')) return;
   clearTimeout(timer);
   timer = setTimeout(() => { state.query = event.target.value; state.page = 1; refreshLearners(); }, 300);
  });
  root.addEventListener('change', event => {
   if (event.target.matches('[data-learner-class]')) { state.classFilter = event.target.value; state.page = 1; refreshLearners(); const box = root.querySelector('[data-perf="all"]'); if (box) box.innerHTML = perfCard('all'); }
   if (event.target.matches('[data-needs-class]')) { state.learnerScope=event.target.value; state.learnerGroup=''; rerender('[data-needs-class]'); return; }
   if (event.target.matches('[data-needs-range]')) { state.learnerRange=event.target.value; state.learnerGroup=''; rerender('[data-needs-range]'); return; }
   if (event.target.matches('[data-learner-status]')) { state.status = event.target.value; state.page = 1; refreshLearners(); }
   if (event.target.matches('[data-ov-class]')) { state.ovCls = event.target.value; state.ovRes = ''; state.ovCut = 60; state.ovDir = 'below'; state.ovFresh = true; state.stdOff = new Set(); rerender('[data-ov-class]'); syncUrl(false); }
   if (event.target.matches('[data-ov-range]')) { state.range = event.target.value; state.ovRes = ''; state.ovFresh = true; rerender('[data-ov-range]'); }
   if (event.target.matches('[data-std]')) { event.target.checked ? state.stdOff.delete(event.target.dataset.std) : state.stdOff.add(event.target.dataset.std); const box = root.querySelector('[data-growth]'); if (box) { box.innerHTML = growthChart(state.ovCls); box.querySelector(`[data-std="${CSS.escape(event.target.dataset.std)}"]`)?.focus(); } }
   if (event.target.matches('[data-ov-res]')) { state.ovRes = event.target.value; state.prio = ''; state.prioTab = 'all'; state.stdOff = new Set(); state.ovCut = 60; state.ovDir = 'below'; state.ovFresh = true; rerender('[data-ov-res]'); }
  });
 }

 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
 const canvas = document.querySelector('x-dc');
 if (canvas) new MutationObserver(mount).observe(canvas, {childList:true, subtree:true});
})();
