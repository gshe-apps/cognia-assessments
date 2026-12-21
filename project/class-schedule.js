/* 17 Dec 2026: Grade 6A sample schedule for December 2026, shared by the returning Overview (Up next, This week)
   and the Assign & Schedule month calendar. The prototype's "today" is Thursday 17 December 2026.
   Completed and needs-scoring sessions link to Results; Fractions on a number line matches the shared
   Observed Results model (evidence-report.js). Times are minutes after midnight. */
(() => {
 const S = (date, id, title, status, start, end, extra = {}) => ({date, id, title, status, start, end, subject: 'Mathematics', cls: 'Grade 6A', tests: 1, items: 6, learners: 24, supports: 2, ...extra});
 window.capClassSchedule = {
  today: '2026-12-17',
  focus: '2026-12-18',
  cls: 'Grade 6A',
  sessions: [
   S('2026-12-01', 'unit-rates', 'Unit rates', 'completed', 540, 600, {standard: '6.RP.A.2'}),
   S('2026-12-03', 'comparing-integers', 'Comparing integers', 'completed', 600, 660, {standard: '6.NS.C.7'}),
   S('2026-12-08', 'expressions', 'Expressions', 'completed', 540, 600, {standard: '6.EE.A.2'}),
   S('2026-12-10', 'nl', 'Fractions on a number line', 'scoring', 600, 660, {standard: '5.NF.A.1', items: 12, form: 'nl'}),
   S('2026-12-11', 'equivalent-fractions-check', 'Equivalent fractions check', 'completed', 540, 600, {standard: '6.NS.A.1'}),
   S('2026-12-14', 'decimals', 'Decimals', 'completed', 540, 600, {standard: '6.NS.B.3'}),
   S('2026-12-15', 'exit-ticket', 'Exit ticket', 'completed', 840, 900, {standard: '6.NS.C.6', items: 3}),
   S('2026-12-03', 'integers-exit-ticket', 'Integers exit ticket', 'completed', 780, 840, {standard: '6.NS.C.7', items: 3}),
   S('2026-12-17', 'equivalent-fractions', 'Equivalent fractions', 'scheduled', 600, 660, {standard: '6.NS.A.1', submitted: 14}),
   S('2026-12-18', 'ratio-reasoning', 'Ratio reasoning', 'scheduled', 540, 600, {standard: '6.RP.A.3'}),
   S('2026-12-21', 'decimals-check', 'Decimals check', 'scheduled', 660, 720, {standard: '6.NS.B.3'}),
   S('2026-12-22', 'fractions-follow-up', 'Fractions follow-up', 'scheduled', 600, 660, {standard: '6.NS.C.6', items: 4})
  ]
 };
})();
