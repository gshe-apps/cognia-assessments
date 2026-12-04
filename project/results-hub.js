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
 const TABS = {overview:'Overview', classes:'Classes', learners:'Learners'};
 const state = {
  tab: TABS[params.get('tab')] ? params.get('tab') : params.get('view') === 'learners' ? 'learners' : 'overview',
  cls: params.get('class') || '',
  period: 'week', dim: 'cls',
  query: '', status: params.get('status') || 'all', classFilter: 'all', page: 1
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

 const avatar = name => `<span class="avatar avatar-lg" aria-hidden="true">${photos[name] ? `<img src="assets/avatars/${photos[name]}" alt="">` : esc(initials(name))}</span>`;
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
  const pill = (tone, ic, label, href, aria) => `<a class="alert alert-${tone} rh-pill" href="${esc(href)}" aria-label="${esc(aria)}"><span class="rh-pill-icon is-${tone}" aria-hidden="true">${icon(ic)}</span><span class="text-body-base font-semibold">${esc(label)}</span>${icon('arrow')}</a>`;
  const list = [
   tests.length ? pill('warning', 'clipboard', `${tests.length} need scoring`, tests[0].href, `${tests.length} ${tests.length === 1 ? 'assessment needs' : 'assessments need'} scoring. Continue scoring`) : '',
   ready.length ? pill('success', 'chart', `${ready.length} new ${ready.length === 1 ? 'result' : 'results'}`, results.href(ready[0]), `${ready.length} new ${ready.length === 1 ? 'result is' : 'results are'} in. Review results`) : ''
  ].filter(Boolean);
  return list.length ? `<div class="rh-pills">${list.join('')}</div>` : '';
 }

 // Each class's share of learners at or above benchmark, on a 0 to 100% axis with the 50% benchmark dashed across.
 function classBars() {
  const items = dimensions.cls.items;
  const ticks = [100, 75, 50, 25, 0];
  return `<div class="chart rh-bars">
   <div class="rh-bars-axis text-body-small text-muted-foreground" aria-hidden="true">${ticks.map(t => `<span style="--at:${t}">${t}%</span>`).join('')}</div>
   <div class="rh-bars-plot" role="list" aria-label="Learners at or above the ${BENCHMARK}% benchmark, by class">
    ${ticks.slice(0, -1).map(t => `<span class="rh-bars-grid" style="--at:${t}" aria-hidden="true"></span>`).join('')}
    <span class="rh-bars-bench" style="--at:${BENCHMARK}" aria-hidden="true"><span class="rh-bars-bench-label text-body-small text-muted-foreground">Benchmark (${BENCHMARK}%)</span></span>
    ${items.map(i => {
     const below = i.pct < BENCHMARK;
     return `<div class="rh-bars-col" role="listitem">
      <span class="text-body-base font-semibold rh-bars-value" aria-hidden="true">${i.pct}%</span>
      <button type="button" class="rh-bars-bar ${below ? 'is-below' : 'is-above'}" style="--at:${i.pct}" data-open-class="${esc(i.key)}" aria-label="${esc(i.name)}: ${i.pct}% at or above benchmark, ${below ? 'below' : 'at or above'} the ${BENCHMARK}% benchmark. Open class">
       <span class="chart-tooltip rh-bars-tip" aria-hidden="true"><span class="font-semibold">${esc(i.name)}</span><span>${i.pct}% at or above benchmark</span><span>${i.below}% of learners below</span></span>
      </button>
     </div>`;
    }).join('')}
   </div>
   <span aria-hidden="true"></span>
   <div class="rh-bars-names text-body-small" aria-hidden="true">${items.map(i => `<span>${esc(i.name)}</span>`).join('')}</div>
  </div>`;
 }

 function takeaways() {
  const items = dimensions.cls.items;
  const belowList = items.filter(i => i.pct < BENCHMARK).sort((a, b) => a.pct - b.pct);
  const best = items.slice().sort((a, b) => b.change - a.change)[0];
  const low = lowestStandard(assessmentsFor());
  const row = (tone, ic, title, text) => `<li class="rh-take"><span class="rh-take-icon is-${tone}" aria-hidden="true">${icon(ic)}</span><div><p class="text-body-base font-semibold">${esc(title)}</p><p class="text-body-base text-muted-foreground">${esc(text)}</p></div></li>`;
  return `<ul class="item-group item-group-divided rh-takes" role="list">
   ${belowList.length ? row('destructive', 'trendDown', `${belowList.length} ${belowList.length === 1 ? 'class' : 'classes'} below benchmark`, `${listJoin(belowList.map(i => `${i.name} (${i.pct}%)`))} ${belowList.length === 1 ? 'needs' : 'need'} support.`) : row('success', 'trendUp', 'All classes at benchmark', `Every class is at or above ${BENCHMARK}%.`)}
   ${best ? row(best.change > 0 ? 'success' : 'destructive', best.change > 0 ? 'trendUp' : 'trendDown', 'Most improved class', best.change > 0 ? `${best.name} improved by ${signed(best.change)}.` : `${best.name} held steady.`) : ''}
   ${low ? row('accent', 'cap', 'Lowest scoring standard', `${low.code} at ${low.pct}% success rate.`) : ''}
  </ul>`;
 }

 function topicRings(list) {
  if (!list.length) return empty('Nothing to show', `No assessment results ${state.period === 'week' ? 'this week' : 'this month'}.`);
  const href = a => calendar().results ? calendar().results.href(a) : '#';
  return `<ul class="rh-topics" role="list">${list.map(a => {
   const above = a.pct >= BENCHMARK;
   return `<li><a class="rh-topic" href="${esc(href(a))}" aria-label="${esc(a.title)}, ${esc(a.cls)}: ${a.pct}%, ${above ? 'at or above' : 'below'} the ${BENCHMARK}% benchmark. View results">
    <span class="progress-ring progress-ring-${above ? 'success' : 'destructive'} rh-topic-ring" aria-hidden="true"><svg viewBox="0 0 40 40"><circle class="progress-ring-track" cx="20" cy="20" r="18" pathLength="100"/><circle class="progress-ring-indicator" cx="20" cy="20" r="18" pathLength="100" style="--value:${a.pct}"/></svg><span class="text-heading font-semibold rh-topic-value">${a.pct}%</span></span>
    <span class="text-body-base font-semibold">${esc(a.title)}</span>
    <span class="text-body-base text-muted-foreground">${esc(a.cls)}</span>
   </a></li>`;
  }).join('')}</ul>`;
 }

 function belowLearners() {
  const list = rosterFor().filter(l => l.below).sort((a, b) => a.avg - b.avg).slice(0, 3);
  if (!list.length) return empty('Nothing to show', 'No learners are below benchmark.');
  return `<ul class="item-group item-group-divided rh-below" role="list">${list.map(l => `<li class="item rh-below-row">
   <span class="item-media">${avatar(l.name)}</span>
   <span class="item-content"><span class="text-body-base font-semibold">${esc(l.name)}</span><span class="text-body-base text-muted-foreground">${esc(l.cls)}</span></span>
   <span class="text-heading font-semibold text-destructive-value" aria-label="${l.avg}% average">${l.avg}%</span>
  </li>`).join('')}</ul>`;
 }

 function overview() {
  const results = assessmentsFor().sort((a, b) => a.pct - b.pct);
  const belowCount = rosterFor().filter(l => l.below).length;
  const TOPICS = 4;
  const intro = (id, title, sub, action = '', over = '') => `<div class="rh-ov-head"><div class="rh-ov-titles"><h2 class="text-body-base font-semibold" id="${id}">${title}</h2>${sub ? `<p class="text-body-small text-muted-foreground">${sub}</p>` : ''}</div>${action}</div>`;
  const side = (id, title, body, action = '') => `<section class="card rh-side-card" aria-labelledby="${id}"><div class="card-content rh-ov-section">${intro(id, title, '', action)}${body}</div></section>`;
  return `<div class="rh-ov rh-ov-grid">
   <section class="rh-ov-section" aria-labelledby="rh-class-title">${intro('rh-class-title', 'Results by class', 'Overall learner performance across your classes.', linkButton('View classes', 'data-tab="classes"'))}${classBars()}</section>
   ${side('rh-take-title', 'Key takeaways', takeaways())}
   <section class="rh-ov-section" aria-labelledby="rh-topic-title">${intro('rh-topic-title', 'Results by topic', 'Performance by key topics in recent assessments.', results.length > TOPICS ? linkButton(state.allTopics ? 'Show fewer' : 'View topics', 'data-all-topics') : '')}${topicRings(state.allTopics ? results : results.slice(0, TOPICS))}</section>
   ${side('rh-below-title', `<span class="rh-heading-count">Learners below benchmark${count(belowCount)}</span>`, belowLearners(), belowCount ? linkButton('View all', 'data-view-below aria-label="View all learners below benchmark"') : '')}
  </div>`;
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
  const learners = rosterFor().filter(l => l.cls === c.name).sort((a, b) => a.avg - b.avg);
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
     <section class="od-res-section" aria-labelledby="rh-class-assess-title">
      <div class="od-res-list-head od-res-bubble-head"><h3 class="text-body-small font-semibold od-res-title" id="rh-class-assess-title">Assessment results${count(results.length)}</h3>${bubbleKey}</div>
      ${assessmentBubbles(results)}
     </section>
     <section class="results-hub-section" aria-labelledby="rh-class-learners-title">
      <h3 class="text-body-small font-semibold rh-heading-count" id="rh-class-learners-title">Learners${count(learners.length)}</h3>
      ${learnerTable(learners, false)}
     </section>
    </div>
    <div class="od-res-side">
     <aside class="od-res-summary" aria-labelledby="rh-class-sum-title">
      <h3 class="od-res-summary-title" id="rh-class-sum-title">${periodLabel()}</h3>
      ${statRow(below ? 'destructive' : 'success', 'Learners below benchmark', share(below, c.total), `${below} of ${c.total} learners`)}
      ${statRow(belowResults ? 'destructive' : 'success', 'Results below benchmark', share(belowResults, results.length), `${belowResults} of ${results.length} assessments`)}
      ${statRow(c.change >= 0 ? 'success' : 'destructive', 'Change in class result', signed(c.change), `Since ${state.period === 'week' ? 'last week' : 'last month'}`)}
      ${low ? statRow(low.pct >= BENCHMARK ? 'success' : 'destructive', 'Lowest scoring standard', low.pct + '%', low.code) : ''}
     </aside>
    </div>
   </div>
  </div>`;
 }

 // ---------- Learners ----------
 const statusBadge = l => `<span class="badge badge-${l.below ? 'destructive' : 'success'}">${l.below ? 'Below benchmark' : 'On track'}</span>`;
 function learnerTable(rows, withClass) {
  if (!rows.length) return '';
  return `<div class="table-wrap"><table class="table"><thead><tr><th>Learner</th>${withClass ? '<th>Class</th>' : ''}<th class="num">Assessments</th><th class="num">Average</th><th>Status</th></tr></thead><tbody>
  ${rows.map(l => `<tr><td><span class="results-hub-person"><span class="avatar avatar-sm" aria-hidden="true">${photos[l.name] ? `<img src="assets/avatars/${photos[l.name]}" alt="">` : esc(initials(l.name))}</span>${esc(l.name)}</span></td>${withClass ? `<td>${esc(l.cls)}</td>` : ''}<td class="num">${l.taken ? `${l.done} of ${l.taken}` : (state.period === 'week' ? 'None this week' : 'None this month')}</td><td class="num">${l.avg}%</td><td>${statusBadge(l)}</td></tr>`).join('')}
  </tbody></table></div>`;
 }
 function filteredLearners() {
  const q = state.query.toLowerCase().trim();
  return rosterFor()
   .filter(l => state.classFilter === 'all' || l.cls === state.classFilter)
   .filter(l => state.status === 'all' || (state.status === 'below') === l.below)
   .filter(l => !q || `${l.name} ${l.cls}`.toLowerCase().includes(q))
   .sort((a, b) => a.avg - b.avg || a.name.localeCompare(b.name));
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
  return status + learnerTable(slice, true) + pagination(rows.length);
 }
 function learners() {
  return `<section class="results-hub-section" aria-labelledby="rh-learners-title">
   <h2 class="text-body-base font-semibold rh-heading-count" id="rh-learners-title">Learner performance${count(rosterFor().length)}</h2>
   <div class="results-hub-filters">
    <div class="search search-md" role="search">${icon('search').replace('class="icon"', 'class="search-icon"')}<input type="search" class="input search-input" placeholder="Search learners" aria-label="Search learners" data-learner-search value="${esc(state.query)}" autocomplete="off"><span class="tooltip-wrap search-clear"><button class="btn btn-ghost btn-icon btn-sm" type="button" aria-label="Clear search">${icon('x')}</button><span class="tooltip" role="tooltip">Clear search</span></span></div>
    <select class="select select-md" aria-label="Class" data-learner-class><option value="all">All classes</option>${classes.map(c => `<option value="${esc(c.name)}" ${state.classFilter === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    <select class="select select-md" aria-label="Benchmark status" data-learner-status><option value="all" ${state.status === 'all' ? 'selected' : ''}>All statuses</option><option value="below" ${state.status === 'below' ? 'selected' : ''}>Below benchmark</option><option value="on" ${state.status === 'on' ? 'selected' : ''}>On track</option></select>
   </div>
   <div class="rh-learner-results" data-learner-results>${learnerRows()}</div>
  </section>`;
 }

 // ---------- Page ----------
 function panel() {
  if (state.tab === 'classes') {
   const c = classesFor().find(x => x.name === state.cls);
   return c ? classDetail(c) : classList();
  }
  return state.tab === 'learners' ? learners() : overview();
 }
 function render(root) {
  dimensions = dimensionsFor();
  // 1 Dec: no This week / This month toggle (the page shows this week); the task pills sit at the top right.
  root.innerHTML = `<header class="results-hub-heading tests-heading-title"><h1 class="text-heading font-semibold">Results</h1><span class="badge badge-destructive">To do</span></header>
  <div class="rh-toolbar">
   <div class="tabs-list assessment-source-switcher" role="tablist" aria-label="Results views">${Object.entries(TABS).map(([key, label]) => `<button type="button" class="tab" role="tab" id="rh-tab-${key}" aria-controls="rh-panel" aria-selected="${state.tab === key}" tabindex="${state.tab === key ? 0 : -1}" data-tab="${key}">${label}</button>`).join('')}</div>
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
   if (state.tab !== 'overview') url.searchParams.set('tab', state.tab);
   if (state.tab === 'classes' && state.cls) url.searchParams.set('class', state.cls);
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
   state.tab = TABS[s.tab] ? s.tab : 'overview'; state.cls = s.cls || '';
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
  let timer;
  root.addEventListener('input', event => {
   if (!event.target.matches('[data-learner-search]')) return;
   clearTimeout(timer);
   timer = setTimeout(() => { state.query = event.target.value; state.page = 1; refreshLearners(); }, 300);
  });
  root.addEventListener('change', event => {
   if (event.target.matches('[data-learner-class]')) { state.classFilter = event.target.value; state.page = 1; refreshLearners(); }
   if (event.target.matches('[data-learner-status]')) { state.status = event.target.value; state.page = 1; refreshLearners(); }
  });
 }

 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
 const canvas = document.querySelector('x-dc');
 if (canvas) new MutationObserver(mount).observe(canvas, {childList:true, subtree:true});
})();
