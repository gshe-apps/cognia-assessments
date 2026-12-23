/* 17 Dec 2026: sample schedule for December 2026, shared by the returning Overview (assigned tests, calendar) and the
   Assign & Schedule calendar. The prototype's "today" is Thursday 17 December 2026.
   Completed and needs-scoring sessions link to Results; Fractions on a number line matches the shared
   Observed Results model (evidence-report.js). Times are minutes after midnight.
   22 Dec: `tests` holds every assigned test with its own sessions; `sessions` is the flat list the calendars draw.
   Sessions edited or added on Overview are kept in sessionStorage, so both pages show the same schedule. */
(() => {
 const KEY = 'capClassTestsV1', TODAY = '2026-12-17';
 const S = (date, id, title, status, start, end, extra = {}) => ({date, id, title, status, start, end, subject: 'Mathematics', cls: 'Grade 6A', tests: 1, items: 6, learners: 24, supports: 2, ...extra});
 const T = (id, title, cls, subject, learners, sessions, extra = {}) => ({id, title, cls, subject, learners, items: 6, standard: '', ...extra,
  sessions: sessions.map(([date, start, end, n, submitted = 0], i) => ({id: 'session-' + (i + 1), name: 'Session ' + (i + 1), date, start, end, learners: n, submitted}))});
 const BASE = [
  T('ratio-rate-reasoning', 'Ratio and rate reasoning', 'Grade 6A', 'Mathematics', 24, [['2026-12-15', 600, 645, 4, 4], ['2026-12-16', 600, 645, 4, 4], ['2026-12-17', 600, 645, 4, 2], ['2026-12-18', 600, 645, 3], ['2026-12-21', 540, 585, 3], ['2026-12-22', 540, 585, 3], ['2026-12-23', 540, 585, 3]], {standard: '6.RP.A.3'}),
  T('heat-energy', 'Heat and energy transfer', 'Grade 6A', 'Science', 24, [['2026-12-17', 660, 720, 7], ['2026-12-18', 660, 720, 6], ['2026-12-21', 660, 720, 6], ['2026-12-22', 660, 720, 5]], {standard: 'MS-PS3-3'}),
  T('math-check-in', 'Grade 6 math check-in', 'Grade 6B', 'Mathematics', 22, [['2026-12-17', 780, 825, 6], ['2026-12-18', 780, 825, 5], ['2026-12-21', 780, 825, 5], ['2026-12-22', 780, 825, 3], ['2026-12-23', 600, 645, 3]], {items: 12, standard: '6.NS.B.3'}),
  T('percent-ratio', 'Percent and ratio problems', 'Grade 7A', 'Mathematics', 35, [['2026-12-18', 540, 585, 12], ['2026-12-21', 600, 645, 11], ['2026-12-22', 600, 645, 8], ['2026-12-23', 660, 705, 4]], {items: 4, standard: '7.RP.A.3'}),
  T('two-step-equations', 'Two-step equations in context', 'Grade 7B', 'Mathematics', 33, [['2027-01-12', 660, 705, 33]], {items: 5, standard: '7.EE.B.4'}),
  T('heat-energy-6b', 'Heat and energy transfer', 'Grade 6B', 'Science', 22, [['2027-01-13', 540, 600, 4], ['2027-01-14', 540, 600, 4], ['2027-01-15', 540, 600, 4], ['2027-01-18', 540, 600, 4], ['2027-01-19', 540, 600, 3], ['2027-01-20', 540, 600, 3]], {standard: 'MS-PS3-3'}),
  T('nl-6c', 'Fractions on a number line', 'Grade 6C', 'Mathematics', 28, [['2026-12-10', 540, 600, 19, 19], ['2026-12-11', 660, 720, 4, 3], ['2026-12-14', 540, 600, 2, 2], ['2026-12-15', 540, 600, 2, 1], ['2026-12-16', 540, 600, 1, 1]], {items: 12, form: 'nl', standard: '5.NF.A.1'}),
  T('nl-6b', 'Fractions on a number line', 'Grade 6B', 'Mathematics', 22, [['2026-12-10', 780, 840, 8, 6], ['2026-12-11', 780, 840, 6, 4], ['2026-12-14', 780, 840, 5, 3], ['2026-12-15', 780, 840, 3, 2]], {items: 12, form: 'nl', standard: '5.NF.A.1'}),
  T('nl', 'Fractions on a number line', 'Grade 6A', 'Mathematics', 24, [['2026-12-10', 600, 660, 24, 22]], {items: 12, form: 'nl', standard: '5.NF.A.1'})
 ];
 const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
 const tests = () => { const saved = read(); return [...BASE.map(t => saved[t.id] ? {...t, ...saved[t.id]} : t), ...Object.values(saved).filter(t => t.added)].filter(t => !t.removed); };
 const write = all => { try { sessionStorage.setItem(KEY, JSON.stringify(all)); } catch {} };
 // Returns a function that puts the schedule back as it was.
 const save = (id, change) => { const before = read(); write({...before, [id]: {...before[id], ...change}}); return () => write(before); };
 const HISTORY = [
  S('2026-12-01', 'unit-rates', 'Unit rates', 'completed', 540, 600, {standard: '6.RP.A.2'}),
  S('2026-12-03', 'comparing-integers', 'Comparing integers', 'completed', 600, 660, {standard: '6.NS.C.7'}),
  S('2026-12-03', 'integers-exit-ticket', 'Integers exit ticket', 'completed', 780, 840, {standard: '6.NS.C.7', items: 3}),
  S('2026-12-04', 'decimals', 'Decimals', 'completed', 540, 600, {standard: '6.NS.B.3'}),
  S('2026-12-07', 'exit-ticket', 'Exit ticket', 'completed', 840, 900, {standard: '6.NS.C.6', items: 3}),
  S('2026-12-08', 'expressions', 'Expressions', 'completed', 540, 600, {standard: '6.EE.A.2'}),
  S('2026-12-11', 'equivalent-fractions-check', 'Equivalent fractions check', 'completed', 540, 600, {standard: '6.NS.A.1'})
 ];
 const flat = t => t.sessions.map((s, i) => S(s.date, t.id + (i ? '-' + (i + 1) : ''), t.title, s.date >= TODAY ? 'scheduled' : (t.id === 'nl' || t.id === 'nl-6b') && !i ? 'scoring' : 'completed', s.start, s.end,
  {cls: t.cls, subject: t.subject, items: t.items, learners: s.learners, submitted: s.submitted, standard: t.standard, test: t.id, n: t.sessions.length > 1 ? i + 1 : 0, ...(t.form ? {form: t.form} : {})}));
 window.capClassSchedule = {
  today: TODAY,
  focus: '2026-12-18',
  now: 620, // 10:20 on the sample day, used by Overview
  cls: 'Grade 6A',
  // The educator's classes and subjects, so Overview can point out the ones without a next test.
  groups: [['Grade 6A', 'Mathematics'], ['Grade 6A', 'Science'], ['Grade 6B', 'Mathematics'], ['Grade 6B', 'Science'], ['Grade 6C', 'Mathematics'], ['Grade 7A', 'Mathematics'], ['Grade 7B', 'Mathematics']].map(([cls, subject]) => ({cls, subject})),
  tests, saveTest: save, sizeOf: cls => BASE.find(t => t.cls === cls)?.learners || 24,
  get sessions() { return [...HISTORY, ...tests().flatMap(flat)]; }
 };
})();
