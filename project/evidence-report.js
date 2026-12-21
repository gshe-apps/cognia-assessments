/* Observed Results (14 Dec 2026, Stephen Wright's Results and Reporting feedback).
   One deterministic demonstration data model shared by every persona:
   - Educator Results (CAP-T13) and Learning Insights (CAP-T16), and the Educator Overview cards (window.capEvidence).
   - School administrator (PA-Overview, PA2-*) and district administrator (SA2-*) reporting.
   Business rules:
   - Results describe one assessment, one version and one set of scoring rules. Different forms are never averaged,
     and district results combine only administrations with the same version and scoring rules.
   - Score statistics use fully scored submissions only. Not started, in progress and awaiting-scoring work is shown
     separately and never counted as zero. Unanswered questions in submitted work earn no points and are counted.
   - Distinct questions are counted separately from points: a 2-point question is one question.
   - No proficiency, mastery, benchmark, growth, ranking, percentile, readiness or risk language. Standards and
     schools are listed by code or alphabetically, never by score.
   - AI suggestions are labelled, tied to the questions and responses behind them, and editable or dismissible.
   - Subgroup privacy is simulated in the browser (minimum group size 10, configurable). In production the server
     must apply the approved rules after every filter change. */
(() => {
'use strict';
const PAGE = location.pathname.split('/').pop() || '';
const ROLE = /^CAP/.test(PAGE) ? 'educator' : /^(SA2|DI-District)/.test(PAGE) ? 'district' : 'school';
const MOUNT = /^(CAP-T13|CAP-T16|PA-Overview|PA2-|SA2-|DI-)/.test(PAGE);
const params = new URLSearchParams(location.search);

/* ---------- helpers ---------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => { let a = hash(seed); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const sum = a => a.reduce((t, v) => t + v, 0);
const pct = (n, d) => d ? Math.round(100 * n / d) + '%' : 'Not available';
const one = n => (Math.round(n * 10) / 10).toString();
const plural = (n, word, many = word + 's') => n + ' ' + (n === 1 ? word : many);
/* CAP terminology: Assessments contain Tests, Tests contain Items. */
const term = s => String(s).replace(/\bQuestions\b/g, 'Items').replace(/\bQuestion\b/g, 'Item').replace(/\bquestions\b/g, 'items').replace(/\bquestion\b/g, 'item');
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const letter = i => 'ABCDE'[i];
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const icon = (d, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
 spark: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/>',
 arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
 info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>', pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
 lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 sort: '<path class="sort-up" d="m7 9 5-5 5 5"/><path class="sort-down" d="m7 15 5 5 5-5"/>', download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'
};

/* ---------- assessments, questions and standards ---------- */
const STANDARDS = {
 '4.NF.A.1': 'Explain why fractions are equivalent using models',
 '5.NF.A.1': 'Place and compare fractions on a number line',
 '5.NF.A.2': 'Compare fractions with different denominators',
 '5.NF.B.3': 'Interpret a fraction as division',
 '5.NF.B.4': 'Multiply fractions using area models',
 '6.NS.C.6': 'Place rational numbers on a number line',
 '6.NS.C.7a': 'Compare and order rational numbers',
 '6.RP.A.1': 'Use ratio language to describe a relationship',
 '7.RP.A.2': 'Recognise proportional relationships'
};
const o = (t, tag = '', why = '') => ({t, tag, why});
const mc = (prompt, std, dok, key, options, extra = {}) => ({kind:'mc', prompt, std, dok, pts:1, key, options, ...extra});
const FORMS = {
 nl: {id:'nl', title:'Fractions on a number line', type:'Interim', date:'10 Dec 2026', closes:'Dec 19', iso:'2026-12-10', grade:6, subject:'Mathematics', qs:[
  /* 21 Dec (designer's Results mock-ups): 12 items, 12 points. type and miss are the wording Results shows for an item. */
  mc('Mark ½ on the number line', '4.NF.A.1', 1, 1, [o('½ placed at the first mark'), o('½ placed halfway between 0 and 1'), o('½ placed after 1')], {name:'Halves on a number line', type:'Number line'}),
  mc('Order ⅓, ½ and ¾ on a line, from least to greatest', '5.NF.A.2', 2, 0, [o('⅓, ½, ¾'), o('½, ⅓, ¾','den','Some students may be reading a larger denominator as a larger fraction.'), o('¾, ½, ⅓')], {name:'Order three fractions on a line', type:'Ordering'}),
  mc('Place ⅔ on the number line', '5.NF.A.1', 2, 0, [{...o('⅔ placed before 1, after ½'), short:'Before 1'}, {...o('⅔ placed after 1','past','This may mean they read the denominator as the whole.'), short:'After 1'}, {...o('⅔ placed at ⅓','ticks','Some students may be counting one part instead of two.'), short:'At ⅓'}], {type:'Number line', line:{max:2, at:[2/3, 1.32, .32]}}),
  mc('3 pizzas are shared equally by 4 learners. How much does each learner get?', '5.NF.B.3', 2, 2, [o('4/3 of a pizza'), o('⅓ of a pizza'), o('¾ of a pizza')], {name:'Share 3 pizzas between 4', type:'Multiple choice'}),
  {kind:'written', prompt:'Explain how your number line shows where ⅔ belongs.', name:'Explain your number line', type:'Written', std:'5.NF.A.1', dok:3, pts:1,
   rubric:['No credit: the position is incorrect, or no reasoning is given.','Full credit: uses the size of the equal parts on the number line to explain the position.'],
   samples:['I put it after 1 because 3 is a big number.','I split 0 to 1 into 3 equal parts and counted 2 parts from 0.'],
   why:['places ⅔ after 1 and does not mention equal parts.','uses the size of the equal parts to explain the position.']},
  mc('Which is greater, ⅔ or ¾?', '5.NF.A.2', 2, 1, [o('⅔','den','Some students may be comparing only the size of each part.'), o('¾'), o('They are equal','same','Some students may be counting that both are one part away from a whole.')], {type:'Multiple choice'}),
  mc('Order ½, ⅔ and ¾ from least', '5.NF.A.2', 2, 0, [o('½, ⅔, ¾'), o('½, ¾, ⅔','den','Some students may be comparing only the size of each part.'), o('¾, ⅔, ½')], {type:'Ordering'}),
  mc('Mark ⅙ on the number line', '5.NF.A.1', 1, 1, [o('⅙ placed at ½'), o('⅙ placed at the first of six equal parts'), o('⅙ placed at 6')], {type:'Number line'}),
  mc('Which fraction is equivalent to ⅗?', '5.NF.A.1', 1, 2, [o('5/7'), o('3/10'), o('6/10')], {name:'Equivalent fractions to ⅗', type:'Multiple choice'}),
  mc('¾ is the same point as ?/8. Find the missing numerator.', '5.NF.A.1', 2, 0, [o('6'), o('3'), o('7')], {name:'Find the missing numerator', type:'Fill in'}),
  mc('A class has 2 calculators for every 3 learners. Which ratio describes calculators to learners?', '6.RP.A.1', 1, 1, [o('3 to 2'), o('2 to 3'), o('2 to 5')], {name:'Describe calculators to learners', type:'Multiple choice'}),
  mc('Shade ¾ of the shape', '4.NF.A.1', 1, 2, [o('1 of 4 parts shaded'), o('2 of 4 parts shaded'), o('3 of 4 parts shaded')], {type:'Drag'})
 ]},
 cmp: {id:'cmp', title:'Comparing fractions', type:'Formative', date:'18 Nov 2026', iso:'2026-11-18', grade:6, subject:'Mathematics', qs:[
  mc('Which fraction is greater?', '6.NS.C.7a', 1, 1, [o('2/5','den','Some students may be reading a larger denominator as a larger fraction.'), o('2/3'), o('They are equal','same','Some students may be comparing the numerators only.')]),
  mc('Which number is closer to 0 on a number line?', '6.NS.C.7a', 2, 1, [o('−1/2','neg','Some students may be treating any negative number as closer to 0.'), o('1/4'), o('They are the same distance from 0','same','Some students may be comparing the numerators only.')]),
  mc('Which statement is true?', '6.NS.C.7a', 2, 0, [o('3/8 < 1/2'), o('3/8 > 1/2','numbig','Some students may be comparing the numerators 3 and 1 only.'), o('3/8 = 1/2')])
 ]},
 eq: {id:'eq', title:'Equivalent fractions', type:'Formative', date:'21 Oct 2026', iso:'2026-10-21', grade:6, subject:'Mathematics', qs:[
  mc('Which fraction is equal to 1/2?', '4.NF.A.1', 1, 1, [o('1/4','ticks','Some students may be choosing the first marked part rather than half of the whole.'), o('2/4'), o('2/3','add','Some students may be adding the same number to the numerator and the denominator.')]),
  mc('3/4 is equal to how many eighths?', '4.NF.A.1', 1, 1, [o('3','num','Some students may be keeping the numerator and changing only the denominator.'), o('6'), o('7')]),
  mc('Which fraction is equal to 2/3?', '4.NF.A.1', 2, 0, [o('4/6'), o('3/4','add','Some students may be adding the same number to the numerator and the denominator.'), o('2/6','num','Some students may be keeping the numerator and changing only the denominator.')]),
  mc('Which fraction is not equal to 1/2?', '4.NF.A.1', 2, 1, [o('4/8'), o('3/5'), o('5/10')])
 ]},
 dec: {id:'dec', title:'Decimals and fractions', type:'Formative', date:'15 Dec 2026', iso:'2026-12-15', grade:6, subject:'Mathematics', scheduled:true, qs:[
  mc('Which decimal is equal to 3/4?', '6.NS.C.6', 1, 0, [o('0.75'), o('0.34'), o('3.4')]),
  mc('Which point on the number line shows 0.5?', '6.NS.C.6', 1, 1, [o('A'), o('B'), o('C')]),
  mc('Which is greater, 0.6 or 3/5?', '6.NS.C.7a', 2, 2, [o('0.6'), o('3/5'), o('They are equal')])
 ]},
 pr: {id:'pr', title:'Proportional relationships', type:'Interim', date:'8 Dec 2026', iso:'2026-12-08', grade:7, subject:'Mathematics', qs:[
  mc('Which table shows a proportional relationship?', '7.RP.A.2', 1, 2, [o('Table A','add','Some students may be looking for a constant difference rather than a constant ratio.'), o('Table B'), o('Table C')]),
  mc('A recipe uses 2 cups of flour for 3 cakes. How much flour is needed for 9 cakes?', '7.RP.A.2', 2, 0, [o('6 cups'), o('8 cups','add','Some students may be adding the same amount rather than multiplying.'), o('4.5 cups')]),
  mc('Which graph shows a proportional relationship?', '7.RP.A.2', 2, 1, [o('A line that does not pass through 0'), o('A straight line through 0'), o('A curve through 0')]),
  mc('What is the constant of proportionality in y = 4x?', '7.RP.A.2', 1, 0, [o('4'), o('x'), o('y')])
 ]}
};
Object.values(FORMS).forEach(f => { f.max = sum(f.qs.map(q => q.pts)); f.stds = [...new Set(f.qs.map(q => q.std))].sort(); });
/* Short item names for the Results views. */
const ITEM_NAMES = {cmp: ['Comparing fractions', 'Distance from 0', 'Comparing with one half'],
 eq: ['Equal to one half', 'Equivalent eighths', 'Equal to two thirds', 'Not equal to one half'], dec: ['Decimals as fractions', 'Decimals on a number line', 'Comparing decimals'],
 pr: ['Proportional tables', 'Scaling a recipe', 'Proportional graphs', 'Constant of proportionality']};
Object.values(FORMS).forEach(f => f.qs.forEach((q, i) => { q.name = q.name || ITEM_NAMES[f.id]?.[i] || (f.id === 'nl' ? q.prompt : '') || 'Item ' + (i + 1); }));
const SUGGEST = {
 past: {action:'Ask students to mark 0 and 1 first, split that space into three equal parts, then count two parts from 0.', question:'Is ⅔ before or after 1 on a number line? Explain how you know.', title:'Review fractions less than 1 on a number line'},
 ticks: {action:'Revisit equal distances: ask students to fold a paper strip into equal parts, then mark 1/2 and explain how they found it.', question:'A number line from 0 to 1 is split into six equal parts. Which mark shows 1/2? Explain how you know.', title:'Review equal parts on a number line'},
 far: {action:'Ask students to say where they started counting from, then place the same fraction again starting at 0.', question:'Start at 0. Which point is 1/4 of the way to 1?', title:'Review measuring from 0'},
 num: {action:'Use a fraction wall to show why 3/4 and 6/8 cover the same amount, then ask students to find one more equal fraction.', question:'Which fraction is equal to 2/5: 2/10, 4/10 or 4/5? Draw a model to show it.', title:'Review equivalent fractions'},
 add: {action:'Contrast adding and multiplying: build 2/3 and 3/4 with fraction strips and ask whether they cover the same amount.', question:'Is 2/3 equal to 3/4? Use fraction strips to explain.', title:'Review equivalent fractions'},
 den: {action:'Compare unit fractions with fraction strips, then ask students to explain which piece is larger and why.', question:'Which is greater, 1/5 or 1/8? Explain using a number line.', title:'Review fraction comparison'},
 same: {action:'Ask students to place both fractions on one number line before they compare them.', question:'Place 2/3 and 2/5 on one number line. Which is farther right?', title:'Review comparing on one number line'},
 neg: {action:'Mark distances from 0 on a number line with negative values, then ask students to compare the distances.', question:'Which is closer to 0: −1/3 or 1/2? Show the distances.', title:'Review distance from 0'},
 numbig: {action:'Ask students to rewrite both fractions with a common denominator before they compare them.', question:'Which is greater, 3/8 or 1/2? Rewrite both in eighths to explain.', title:'Review comparing with common denominators'}
};

/* ---------- schools, classes and students ---------- */
const SCHOOLS = [
 {name:'Lincoln Middle School', classes:[['Grade 6A','Sara Lee',24],['Grade 6B','Daniel Okafor',22],['Grade 6C','Priya Tan',28],['Grade 7A','Alice Moreau',26],['Grade 7B','Jordan Kim',25]]},
 {name:'Oak Valley Middle School', classes:[['Grade 6A','Hannah Price',23],['Grade 6B','Marcus Bell',25],['Grade 7A','Lena Ortiz',27]]},
 {name:'Riverside Middle School', classes:[['Grade 6A','Omar Haddad',21],['Grade 6B','Grace Liu',24],['Grade 6C','Tom Avery',20],['Grade 7A','Nadia Rahman',26]]}
];
const MY_SCHOOL = SCHOOLS[0].name, MY_CLASSES = ['Grade 6A','Grade 6B','Grade 6C'];
const FIRST = 'Mia Eli Zoe Noah Ava Leo Sophia Omar Ella Kai Hana Alex Grace Liam Olivia Ruby Theo Aiden Maya Caleb Isla Lucas Samantha Jack Ben Lily Sofia Adam Nora Felix Ivy Jonah Amara Ravi Elena Mateo Priya Tess Hugo Lena'.split(' ');
const LAST = 'Carter Chen Singh Wilson Brown Patel Garcia Nguyen Okafor Rossi Kim Lopez Murphy Adams Bennett Clarke Diaz Evans Fischer Haddad'.split(' ');
/* 21 Dec (designer's Results mock-ups): Grade 6A at Lincoln is a fixed class. Each row is a name, a portrait in the shared
   atlas, the option chosen on each of the 12 items of Fractions on a number line (- is blank, ? awaits scoring, empty means
   not submitted; the written item holds its score) and the pattern a teacher would see first. Every count is worked out from these. */
const CLASS_6A = [
  ['Lily Chen', 3, '111200-00110', 'Places fractions past 1 on the number line'],
  ['Sofia Rossi', 5, '1222?212-212'],
  ['Nina Lopez', 7, '111200-11112', 'Thinks ¾ is less than ⅔ (Q3, Q6)'],
  ['Maya Patel', 8, '1222?2--2212'],
  ['Jonah Moyo', 2, '101-00212112', 'Missed comparing ⅔ and ¾ (Q3, Q6, Q7)'],
  ['Ben Garcia', 6, '111202112-12', 'Ordering three fractions (Q2, Q7)'],
  ['Amara Kim', 1, '10120001-212', 'Comparing unlike fractions (Q3, Q6)'],
  ['Eli Okafor', 0, '10-202212112', 'Comparing unlike fractions (Q6, Q7)'],
  ['Hana Diaz', 7, '101201110012', 'Explaining their reasoning (Q5, Q9)'],
  ['Mia Fischer', 3, '1002?0012002'],
  ['Liam Okafor', 4, '001-11012011'],
  ['Caleb Clarke', 9, '10-011212012'],
  ['Theo Lopez', 6, '100111012012'],
  ['Tess Chen', 5, '101211012020'],
  ['Ruby Garcia', 8, '102011102012'],
  ['Leo Carter', 2, '120211212002'],
  ['Sophia Bennett', 1, '101211012022'],
  ['Noah Brown', 0, '110112012012'],
  ['Isla Okafor', 7, '120011112012'],
  ['Ella Garcia', 3, '100100012011'],
  ['Adam Chen', 9, '100212012002'],
  ['Kai Evans', 4, '110210012022'],
  ['Thandi Nkosi', 8, ''],
  ['Leo Brandt', 9, '']
];
const is6A = (school, cls) => school === 'Lincoln Middle School' && cls === 'Grade 6A';
function sampleAnswer(q, c, idx) {
 if (c === '-') return {state: 'unanswered', opt: null, score: 0, text: ''};
 if (q.kind === 'written') { const auto = c === '?' ? (idx % 3 ? 1 : 0) : +c; return {state: c === '?' ? 'pending' : 'scored', auto, score: c === '?' ? null : auto, text: q.samples[auto]}; }
 return {state: 'scored', opt: +c, score: +c === q.key ? 1 : 0};
}
function roster(school, cls, size) {
 if (is6A(school, cls)) return CLASS_6A.map(([name, pic, picks, note]) => {
  const t = rng('tags' + name + school)(), u = rng('sub' + name + school);
  const tags = new Set([t < .26 ? 'ticks' : '', t > .58 && t < .82 ? 'den' : '', t > .74 && t < .9 ? 'num' : '', t > .9 ? 'add' : ''].filter(Boolean));
  return {name, pic, picks, note, tags, el: u() < .12, iep: u() < .13};
 });
 const r = rng(school + cls), used = new Set(), list = [];
 while (list.length < size) {
  const name = FIRST[Math.floor(r() * FIRST.length)] + ' ' + LAST[Math.floor(r() * LAST.length)];
  if (used.has(name)) continue; used.add(name);
  const t = rng('tags' + name + school)(), u = rng('sub' + name + school);
  const tags = new Set([t < .26 ? 'ticks' : '', t > .58 && t < .82 ? 'den' : '', t > .74 && t < .9 ? 'num' : '', t > .9 ? 'add' : ''].filter(Boolean));
  list.push({name, tags, el: u() < .12, iep: u() < .13});
 }
 return list;
}
/* Who has not started, is in progress or is awaiting scoring, by administration. Everyone else is fully scored. */
const PLAN = {
 'Lincoln Middle School|Grade 6B|nl': {ns:3, ip:4, aw:6}, 'Lincoln Middle School|Grade 6C|nl': {ns:2, ip:0, aw:0},
 'Lincoln Middle School|Grade 6A|dec': {ns:24, ip:0, aw:0}
};
const ADMINS = [];
SCHOOLS.forEach(s => s.classes.forEach(([cls, teacher, size]) => {
 const kids = roster(s.name, cls, size), grade = Number(cls.match(/\d/)[0]);
 const forms = grade === 7 ? ['pr'] : ['eq', 'cmp', 'nl', ...(s.name === MY_SCHOOL && cls === 'Grade 6A' ? ['dec'] : [])];
 forms.forEach(fid => {
  const form = FORMS[fid], key = s.name + '|' + cls + '|' + fid, h = hash(key);
  const plan = PLAN[key] || {ns: h % 3, ip: fid === 'nl' || fid === 'pr' ? (h >> 4) % 3 : 0, aw: fid === 'nl' ? (h >> 7) % 3 : 0};
  const version = fid === 'nl' && s.name.startsWith('Riverside') ? 'Version B' : 'Version A';
  const order = kids.map((k, i) => ({i, r: rng(key + k.name)()})).sort((a, b) => a.r - b.r).map(x => x.i);
  const admin = {id: hash(key).toString(36), school: s.name, cls, teacher, grade, form, version, rules: version === 'Version B' ? 'Scoring rules B' : 'Scoring rules A', students: []};
  admin.students = kids.map((k, i) => {
   if (fid === 'nl' && is6A(s.name, cls)) {
    const status = !k.picks ? 'ns' : k.picks.includes('?') ? 'aw' : 'sc';
    return {...k, idx: i, status, resp: form.qs.map((q, qi) => k.picks ? sampleAnswer(q, k.picks[qi], i) : {state: 'unattempted'}), time: !k.picks ? null : k.name === 'Maya Patel' ? 9 : 12 + Math.floor(rng(key + k.name + 't')() * 11)};
   }
   const pos = order.indexOf(i), status = pos < plan.ns ? 'ns' : pos < plan.ns + plan.ip ? 'ip' : pos < plan.ns + plan.ip + plan.aw ? 'aw' : 'sc';
   const resp = form.qs.map((q, qi) => answer(admin, k, q, qi, status));
   return {...k, idx: i, status, resp, time: status === 'aw' || status === 'sc' ? 9 + Math.floor(rng(key + k.name + 't')() * 14) : null};
  });
  ADMINS.push(admin);
 });
}));
function answer(admin, kid, q, qi, status) {
 if (status === 'ns') return {state: 'unattempted'};
 const r = rng(admin.form.id + kid.name + qi)();
 if (status === 'ip') return {state: 'unattempted', saved: qi < 2};
 if (q.kind === 'written') {
  if (r < .03) return {state: 'unanswered', score: 0, text: ''};
  const score = r < (kid.tags.has('den') ? .4 : .78) ? q.pts : 0;
  return {state: status === 'aw' ? 'pending' : 'scored', auto: score, score: status === 'aw' ? null : score, text: q.samples[score]};
 }
 if (r < .03) return {state: 'unanswered', opt: null, score: 0};
 const lure = q.options.findIndex(x => x.tag && kid.tags.has(x.tag));
 let opt;
 if (lure >= 0 && r < .82) opt = lure;
 else if (r < .86) opt = q.key;
 else { const wrong = q.options.map((_, i) => i).filter(i => i !== q.key); opt = wrong[Math.floor(rng(kid.name + qi + 'w')() * wrong.length)]; }
 return {state: 'scored', opt, score: opt === q.key ? 1 : 0};
}
/* Teacher scoring of written responses is kept in the browser. */
const SCORE_KEY = 'capEvScoresV1';
function applyScores() {
 const saved = store.get(SCORE_KEY, {});
 ADMINS.forEach(a => a.students.forEach(s => {
  if (s.status === 'sc' || s.status === 'aw') s.resp.forEach((r, qi) => {
   const v = saved[a.id + ':' + s.idx + ':' + qi];
   if (r.state === 'pending' && v != null) { r.state = 'scored'; r.score = v; r.text = a.form.qs[qi].samples[r.auto]; }
  });
  if (s.status === 'aw' && s.resp.every(r => r.state !== 'pending')) { s.status = 'sc'; if (s.scoredAt == null && s.submittedAt != null) s.scoredAt = 840; }
 }));
}
/* Illustrative submission and scoring times on the assessment day (minutes after midnight). */
ADMINS.forEach(a => { if (a.form.scheduled) return; a.timing = true; a.students.forEach(s => {
 const r = rng(a.id + s.name + 'at');
 s.submittedAt = s.status === 'sc' || s.status === 'aw' ? 480 + Math.floor(r() * 330) : null;
 s.scoredAt = s.status === 'sc' ? Math.min(838, s.submittedAt + 10 + Math.floor(r() * 50)) : null;
}); });
applyScores();
const total = s => sum(s.resp.map(r => r.score || 0));
const STATUS = {ns:'Not started', ip:'In progress', aw:'Awaiting scoring', sc:'Fully scored'};
const STATUS_BADGE = {ns:'badge-outline', ip:'badge-secondary', aw:'badge-info', sc:'badge-success'};

/* ---------- statistics ---------- */
function stats(rows, form) {
 const scored = rows.filter(s => s.status === 'sc'), submitted = rows.filter(s => s.status === 'sc' || s.status === 'aw');
 const scores = scored.map(total).sort((a, b) => a - b), n = scores.length;
 const median = n ? (scores[Math.floor((n - 1) / 2)] + scores[Math.floor(n / 2)]) / 2 : null;
 const dist = Array.from({length: form.max + 1}, (_, v) => scores.filter(x => x === v).length);
 return {rows, form, assigned: rows.length, started: rows.filter(s => s.status !== 'ns').length, submitted: submitted.length, scored: n,
  ns: rows.filter(s => s.status === 'ns').length, ip: rows.filter(s => s.status === 'ip').length, aw: rows.filter(s => s.status === 'aw').length,
  scores, avg: n ? sum(scores) / n : null, median, min: n ? scores[0] : null, max: n ? scores[n - 1] : null, dist,
  pending: sum(submitted.map(s => s.resp.filter(r => r.state === 'pending').length)), unanswered: sum(submitted.map(s => s.resp.filter(r => r.state === 'unanswered').length)), scoredRows: scored};
}
function questionStats(rows, form, qi) {
 const q = form.qs[qi], scored = rows.filter(s => s.status === 'sc'), cells = scored.map(s => s.resp[qi]);
 const full = cells.filter(r => r.score === q.pts && r.state === 'scored').length, partial = cells.filter(r => r.state === 'scored' && r.score > 0 && r.score < q.pts).length;
 const unanswered = cells.filter(r => r.state === 'unanswered').length, none = cells.length - full - partial - unanswered;
 const options = q.kind === 'mc' ? q.options.map((_, i) => scored.filter(s => s.resp[qi].opt === i)) : Array.from({length: q.pts + 1}, (_, v) => v).map(v => scored.filter(s => s.resp[qi].state === 'scored' && s.resp[qi].score === v));
 const pending = rows.filter(s => s.status === 'aw' && s.resp[qi].state === 'pending').length;
 return {q, n: scored.length, full, partial, none, unanswered, options, pending, earned: sum(cells.map(r => r.score || 0))};
}
function standardStats(rows, form) {
 return form.stds.map(code => {
  const ids = form.qs.map((q, i) => q.std === code ? i : -1).filter(i => i >= 0), scored = rows.filter(s => s.status === 'sc');
  return {code, label: STANDARDS[code], ids, questions: ids.length, possible: scored.length * sum(ids.map(i => form.qs[i].pts)), earned: sum(scored.map(s => sum(ids.map(i => s.resp[i].score || 0)))),
   students: scored.length, assigned: rows.length, pending: sum(rows.filter(s => s.status === 'aw').map(s => ids.filter(i => s.resp[i].state === 'pending').length)),
   unanswered: sum(scored.map(s => ids.filter(i => s.resp[i].state === 'unanswered').length)), dok: [...new Set(ids.map(i => form.qs[i].dok))].sort().join(', '),
   shared: ids.some(i => form.qs[i].shared)};
 });
}
/* Learning insights: observed evidence, a possible interpretation only where the answer options or rubric support it,
   and a suggested action. Each one points at the questions and responses behind it. */
function insights(admin, rows = admin.students) {
 const form = admin.form, st = stats(rows, form), out = [];
 if (!st.scored) return out;
 form.qs.forEach((q, qi) => {
  if (q.kind !== 'mc') return;
  const qs = questionStats(rows, form, qi);
  q.options.forEach((opt, oi) => {
   const picked = qs.options[oi];
   if (oi === q.key || !opt.tag || picked.length < 3 || picked.length / qs.n < .15) return;
   const earlier = recurring(admin, picked, opt.tag);
   const limited = picked.length < 4;
   out.push({id: admin.id + '-p-' + qi + '-' + oi, kind: 'pattern', qi, oi, tag: opt.tag, students: picked.map(s => s.name),
    title: SUGGEST[opt.tag].title,
    observed: `${picked.length} of ${qs.n} scored students selected ${letter(oi)} (${opt.t}) for Question ${qi + 1}.`,
    interpretation: opt.why + (earlier.count ? ` ${plural(earlier.count, 'of these students', 'of these students')} also selected an option like this in ${earlier.where}.` : ''),
    question: limited ? 'Is this pattern consistent with what you have seen in class work?' : '',
    action: SUGGEST[opt.tag].action, followUp: SUGGEST[opt.tag].question, evidence: `Question ${qi + 1}, option ${letter(oi)}`});
  });
 });
 const wi = form.qs.findIndex(q => q.kind === 'written');
 if (wi >= 0) {
  const qs = questionStats(rows, form, wi);
  if (qs.partial >= 3) out.push({id: admin.id + '-w-' + wi, kind: 'written', qi: wi, students: qs.options[1].map(s => s.name), title: 'Review explanations with partial credit',
   observed: `${qs.partial} of ${qs.n} scored responses to Question ${wi + 1} received partial credit (1 of 2 points).`,
   interpretation: 'Under the scoring criteria, these responses state the order without using the number line, so the reasoning is not yet visible in the written work.',
   question: '', action: 'Ask students to label the equal parts on the number line and explain the order in one sentence.', followUp: 'Use the number line to explain why 2/3 is greater than 2/5.', evidence: `Question ${wi + 1}, partial-credit responses`});
 }
 const shared = form.qs.map((q, i) => q.shared ? i : -1).filter(i => i >= 0);
 if (shared.length > 1) out.push({id: admin.id + '-l', kind: 'limited', qi: shared[0], students: [], title: 'Limited, related evidence on one standard',
  observed: `Questions ${shared.map(i => i + 1).join(' and ')} are the only questions on ${form.qs[shared[0]].std}, and they share one number line.`,
  interpretation: '', question: 'What have students shown about comparing fractions in other classroom work?',
  action: 'Before any grading or grouping decision, consider collecting more evidence with one or two independent comparison questions.', followUp: '', evidence: `Questions ${shared.map(i => i + 1).join(' and ')}`});
 const all = st.scoredRows.filter(s => total(s) === form.max);
 if (all.length >= 2) out.push({id: admin.id + '-e', kind: 'enrich', qi: 0, students: all.map(s => s.name), title: 'Optional enrichment',
  observed: `${plural(all.length, 'student')} earned all ${form.max} points on this assessment.`,
  interpretation: 'A correct response describes that response only. It does not establish mastery of the standard.',
  question: '', action: 'Consider asking them to create two fractions that are close together, place them on a number line and explain which is greater.', followUp: 'Write two fractions between 1/2 and 1 and explain which is greater using a number line.', evidence: 'All questions, full-credit responses'});
 return out;
}
function recurring(admin, picked, tag) {
 const earlier = ADMINS.filter(a => a.school === admin.school && a.cls === admin.cls && a !== admin && a.form.iso < admin.form.iso && !a.form.scheduled);
 let count = 0; const where = new Set();
 picked.forEach(p => { const hit = earlier.some(a => { const s = a.students.find(x => x.name === p.name); return s && s.status === 'sc' && a.form.qs.some((q, qi) => { const opt = q.options?.[s.resp[qi].opt]; if (opt && opt.tag === tag) { where.add(a.form.title); return true; } return false; }); }); if (hit) count++; });
 return {count, where: [...where].join(' and ')};
}

/* ---------- earlier assessments for History (21 Dec, designer's mock-up) ----------
   Short checks delivered to one class since September. They are kept out of ADMINS, so the latest assessment and every other
   screen stay as they are, but have the same shape, so a row in History opens a full report. */
const five = (std, rows) => rows.map(([name, prompt, key, ...opts]) => mc(prompt, std, 1, key, opts.map(t => o(t)), {name, type: 'Multiple choice'}));
const CHECKS = {
 'Area models': five('5.NF.B.4', [['Half of a half', 'An area model shows ½ × ½. What part is shaded twice?', 1, '½', '¼', '1'], ['Two thirds of a half', 'What is ⅔ × ½?', 0, '⅓', '3/5', '⅔'], ['Parts in the model', 'A rectangle is split into 3 rows and 4 columns. How many equal parts is that?', 2, '7', '9', '12'], ['Three quarters of two thirds', 'What is ¾ × ⅔?', 1, '5/7', '½', '¾'], ['Reading the overlap', '6 of 12 equal parts are shaded twice. Which fraction is that?', 0, '½', '⅙', '⅓']]),
 'Fraction strips': five('4.NF.A.1', [['Halves and quarters', 'How many ¼ strips match a ½ strip?', 1, '1', '2', '4'], ['Thirds and sixths', 'How many ⅙ strips match a ⅔ strip?', 2, '2', '3', '4'], ['Equal strips', 'Which strip is as long as ¾?', 0, '6/8', '4/5', '3/8'], ['A longer strip', 'Which strip is longest?', 1, '½', '⅝', '⅜'], ['Whole strip', 'How many ⅕ strips make 1 whole?', 2, '1', '4', '5']]),
 'Exit ticket': five('5.NF.A.2', [['Greater fraction', 'Which is greater, ⅜ or ⅝?', 1, '⅜', '⅝', 'They are equal'], ['Closest to one half', 'Which is closest to ½?', 0, '4/7', '⅛', '⅞'], ['Less than one half', 'Which is less than ½?', 2, '⅗', '4/6', '⅖'], ['Order two fractions', 'Which statement is true?', 0, '⅓ < ½', '⅓ > ½', '⅓ = ½'], ['Closest to 1', 'Which is closest to 1?', 1, '¾', '9/10', '⅔']]),
 'Mixed numbers': five('5.NF.A.1', [['As a mixed number', 'Which mixed number equals 5/4?', 0, '1¼', '1½', '5¼'], ['As a fraction', 'Which fraction equals 2½?', 1, '3/2', '5/2', '7/2'], ['On the line', 'Between which whole numbers is 7/3?', 1, '1 and 2', '2 and 3', '7 and 8'], ['Greater than 2', 'Which is greater than 2?', 2, '7/4', '5/3', '9/4'], ['Whole and part', 'How many quarters are in 1¾?', 0, '7', '4', '5']]),
 'Ratio quick check': five('6.RP.A.1', [['Write a ratio', 'There are 4 red and 6 blue tiles. What is the ratio of red to blue?', 0, '4 to 6', '6 to 4', '4 to 10'], ['For every', '2 cups of rice need 3 cups of water. How much water is needed for every 1 cup of rice?', 1, '1 cup', '1½ cups', '2 cups'], ['Equal ratios', 'Which ratio is equal to 2 to 3?', 2, '3 to 4', '4 to 5', '4 to 6'], ['Part to whole', 'There are 3 cats and 5 dogs. What is the ratio of cats to all pets?', 1, '3 to 5', '3 to 8', '5 to 8'], ['Describe it', 'For every 5 learners there is 1 tablet. How many tablets are there for 20 learners?', 0, '4', '5', '15']])
};
CHECKS['Mixed numbers check'] = CHECKS['Mixed numbers warm-up'] = CHECKS['Mixed numbers'];
/* date, title, learners who did not submit, average % of points */
const PAST = [['2026-12-17', 'Area models', 2, 61], ['2026-12-16', 'Fraction strips', 1, 64], ['2026-12-15', 'Exit ticket', 0, 69], ['2026-12-15', 'Mixed numbers warm-up', 0, 72], ['2026-12-15', 'Ratio quick check', 3, 57], ['2026-12-09', 'Mixed numbers check', 2, 71], ['2026-12-08', 'Fraction strips', 3, 58], ['2026-12-03', 'Area models', 3, 74], ['2026-12-02', 'Mixed numbers', 1, 66],
 ['2026-11-24', 'Exit ticket', 1, 63], ['2026-11-19', 'Ratio quick check', 2, 70], ['2026-11-12', 'Fraction strips', 0, 67], ['2026-11-10', 'Mixed numbers warm-up', 1, 59], ['2026-11-04', 'Area models', 2, 62], ['2026-10-29', 'Exit ticket', 0, 73], ['2026-10-27', 'Ratio quick check', 1, 60], ['2026-10-14', 'Mixed numbers check', 2, 65], ['2026-10-08', 'Fraction strips', 1, 71], ['2026-10-06', 'Area models', 3, 56], ['2026-09-30', 'Exit ticket', 0, 68], ['2026-09-24', 'Mixed numbers', 2, 64]];
const pastCache = {};
function pastFor(cls) {
 if (pastCache[cls]) return pastCache[cls];
 const base = ADMINS.find(a => a.school === MY_SCHOOL && a.cls === cls);
 if (!base) return [];
 return pastCache[cls] = PAST.map(([iso, title, out, avg]) => {
  const qs = CHECKS[title], id = 'h-' + iso + '-' + title.toLowerCase().replace(/\W+/g, '-'), key = cls + id, max = sum(qs.map(q => q.pts));
  const [y, m, d] = iso.split('-').map(Number), date = d + ' ' + MONTHS[m - 1].slice(0, 3) + ' ' + y;
  const form = {id, title, type: 'Formative', date, iso, grade: base.grade, subject: 'Mathematics', qs, max, stds: [...new Set(qs.map(q => q.std))].sort()};
  const order = base.students.map((s, i) => ({i, r: rng(key + s.name)()})).sort((a, b) => a.r - b.r).map(x => x.i), missing = new Set(order.slice(0, out));
  const cells = base.students.flatMap((s, i) => missing.has(i) ? [] : qs.map((_, qi) => ({i, qi, r: .7 * rng(key + s.name + qi)() + .3 * rng(cls + s.name)()}))).sort((a, b) => a.r - b.r);
  const right = new Set(cells.slice(0, Math.round(cells.length * avg / 100)).map(c => c.i + ':' + c.qi));
  const students = base.students.map((s, i) => {
   const away = missing.has(i), r = rng(key + s.name + 'at');
   const resp = qs.map((q, qi) => { if (away) return {state: 'unattempted'}; const ok = right.has(i + ':' + qi), wrong = q.options.map((_, x) => x).filter(x => x !== q.key), opt = ok ? q.key : wrong[Math.floor(rng(key + s.name + qi + 'w')() * wrong.length)]; return {state: 'scored', opt, score: ok ? 1 : 0}; });
   const at = away ? null : 480 + Math.floor(r() * 330);
   return {name: s.name, pic: s.pic, tags: s.tags, el: s.el, iep: s.iep, idx: i, status: away ? 'ns' : 'sc', resp, time: away ? null : 5 + Math.floor(r() * 8), submittedAt: at, scoredAt: at};
  });
  return {id: hash(key).toString(36), school: MY_SCHOOL, cls, teacher: base.teacher, grade: base.grade, form, version: 'Version A', rules: 'Scoring rules A', students};
 });
}

/* ---------- shared API (Overview and other screens read the same numbers) ---------- */
const adminsFor = (school, cls) => ADMINS.filter(a => a.school === school && a.cls === cls).sort((a, b) => b.form.iso.localeCompare(a.form.iso));
window.capEvidence = {FORMS, STANDARDS, ADMINS, SCHOOLS, MY_SCHOOL, MY_CLASSES, STATUS, STATUS_BADGE, stats, insights, questionStats, standardStats, adminsFor, pastFor, total, yearOf,
 latestWithResults: cls => adminsFor(MY_SCHOOL, cls).find(a => stats(a.students, a.form).scored),
 resultsHref: (cls, fid, tab) => 'CAP-T13-Results.dc.html?' + new URLSearchParams({class: cls, form: fid, ...(tab ? {tab} : {})})};
if (!MOUNT) return;

/* ---------- view state ---------- */
const TABS = ROLE === 'educator'
 ? [['summary','Summary'],['insights','Learning insights'],['students','Learners'],['responses','Responses'],['items','Items'],['standards','Evidence by standard'],['history','Assessment history']]
 : [['summary','Summary'],['participation','Participation'],['results','Observed results'],['standards','Evidence by standard'],['items','Items'],['subgroups','Subgroups'],['history','Assessment history'],['quality','Data quality']];
const LEGACY_FORM = ['nl','cmp','eq'];
const V = {
 school: ROLE === 'district' ? (params.get('school') || 'all') : MY_SCHOOL,
 cls: ROLE === 'educator' ? (MY_CLASSES.includes(params.get('class')) ? params.get('class') : 'Grade 6A') : (params.get('class') || 'all'),
 grade: Number(params.get('grade')) || 6,
 form: FORMS[params.get('form')] ? params.get('form') : LEGACY_FORM[Number(params.get('form'))] || 'nl',
 tab: params.get('tab') || (PAGE.startsWith('CAP-T16') ? 'insights' : /Subgroups/.test(PAGE) ? 'subgroups' : /Schools|Grades/.test(PAGE) ? 'participation' : params.has('history') ? 'history' : 'summary'),
 q: Math.max(0, Number(params.get('question') || params.get('item')) || 0), student: -1, sort: 'name', dir: 1, opt: params.get('option') ? Number(params.get('option')) : null, std: '',
 overview: ROLE === 'educator' && !params.has('form') && !params.has('tab') && !params.has('history') && !PAGE.startsWith('CAP-T16'), measure: 'participation', month: null, subject: 'Mathematics',
 dim: 'el', threshold: 10, window: 'term', showDismissed: false
};
if (params.get('view') === 'learners') V.tab = 'students';
if (V.tab === 'questions') V.tab = 'items';
if (!TABS.some(t => t[0] === V.tab)) V.tab = 'summary';
if (ROLE !== 'educator' && FORMS[V.form].grade !== V.grade) V.grade = FORMS[V.form].grade;

function scopeAdmins() {
 if (ROLE === 'educator') return ADMINS.filter(a => a.school === MY_SCHOOL && a.cls === V.cls && a.form.id === V.form);
 return ADMINS.filter(a => a.form.id === V.form && (V.school === 'all' || a.school === V.school) && (V.cls === 'all' || a.cls === V.cls));
}
const formsForScope = () => {
 const list = ROLE === 'educator' ? adminsFor(MY_SCHOOL, V.cls).map(a => a.form) : [...new Set(ADMINS.filter(a => a.grade === V.grade && (V.school === 'all' || a.school === V.school)).map(a => a.form))];
 return list.sort((a, b) => b.iso.localeCompare(a.iso));
};
/* Comparability: combine only administrations with the same version and scoring rules. */
function comparable(admins) {
 const groups = {}; admins.forEach(a => { const k = a.version + '|' + a.rules; (groups[k] = groups[k] || []).push(a); });
 const keys = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);
 return {main: groups[keys[0]] || [], other: keys.slice(1).flatMap(k => groups[k]), version: keys[0] ? keys[0].split('|')[0] : 'Version A'};
}
const rowsOf = admins => admins.flatMap(a => a.students.map(s => ({...s, admin: a})));

/* ---------- small renderers ---------- */
const btn = (label, ev, cls = 'btn-ghost', extra = '') => `<button type="button" class="btn ${cls}" data-ev="${esc(ev)}" ${extra}>${label}</button>`;
const card = (inner, cls = '') => `<section class="card ${cls}"><div class="card-content ev-stack">${inner}</div></section>`;
const tableHtml = (head, rows, opts = {}) => `<div class="table-wrap"><table class="table${opts.cls ? ' ' + opts.cls : ''}"${opts.label ? ` aria-label="${esc(opts.label)}"` : ''}><thead><tr>${head.map(h => typeof h === 'string' ? `<th>${h || '<span class="sr-only">Actions</span>'}</th>` : `<th${h.num ? ' class="num"' : ''}${h.sort ? ` aria-sort="${V.sort === h.sort ? (V.dir === 1 ? 'ascending' : 'descending') : 'none'}"` : ''}>${h.sort ? `<button type="button" class="table-sort" data-ev="sort:${h.sort}">${h.label}${icon(I.sort, 'icon')}</button>` : h.label}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${head[i] && head[i].num ? ' class="num"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const stat = (label, value, sub = '') => `<div class="ev-stat"><span class="text-body-small text-muted-foreground">${label}</span><strong class="text-heading font-semibold">${value}</strong>${sub ? `<span class="text-body-small text-muted-foreground">${sub}</span>` : ''}</div>`;
const note = (text, tone = 'info') => `<div class="alert alert-${tone}" role="note">${icon(I.info)}<p class="alert-description">${text}</p></div>`;
const aiBadge = '<span class="badge badge-info">' + icon(I.spark) + 'AI suggestion</span>';
function distribution(st, label) {
 const peak = Math.max(1, ...st.dist);
 return `<figure class="ev-dist" role="img" aria-label="${esc(label + ': ' + st.dist.map((c, v) => `${c} with ${v} points`).join(', '))}">
  <div class="ev-dist-cols">${st.dist.map((c, v) => `<div class="ev-dist-col"><span class="text-body-small">${c}</span><svg class="graphic ev-dist-bar" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="${100 - Math.max(c ? 4 : 0, c / peak * 100)}" width="32" height="${Math.max(c ? 4 : 0, c / peak * 100)}" rx="4" fill="var(--chart-1)"/></svg><span class="text-body-small text-muted-foreground">${v}</span></div>`).join('')}</div>
  <figcaption class="text-body-small text-muted-foreground">Points earned (0 to ${st.form.max}), number of fully scored students above each column</figcaption></figure>`;
}
function statusRow(st) {
 return `<div class="ev-row" role="list" aria-label="Scoring and completion">${[['sc', st.scored], ['aw', st.aw], ['ip', st.ip], ['ns', st.ns]].map(([k, n]) => `<span role="listitem" class="badge ${STATUS_BADGE[k]}">${n} ${STATUS[k].toLowerCase()}</span>`).join('')}</div>`;
}
function contextCard(admins, st) {
 const form = FORMS[V.form], a = admins[0] || {}, cmp = comparable(admins);
 const scope = ROLE === 'educator' ? V.cls : V.cls !== 'all' ? V.cls + ', ' + (V.school === 'all' ? '' : V.school) : V.school === 'all' ? 'All schools' : V.school;
 const items = [['Scope', scope], ['Grade', 'Grade ' + form.grade], ['Subject', form.subject], ['Date', form.date], ['Version', cmp.version + (cmp.other.length ? ' (Version B reported separately)' : '')], ['Questions', form.qs.length], ['Possible points', form.max], ['Students represented', `${st.scored} of ${st.assigned} fully scored`]];
 return `<section class="card ev-context" aria-labelledby="ev-context-title"><div class="card-content ev-stack">
  <div class="ev-row"><h2 class="text-body-base font-semibold" id="ev-context-title">${esc(form.title)}</h2><span class="badge badge-secondary">${form.type}</span>${form.scheduled ? '<span class="badge badge-outline">Scheduled</span>' : ''}</div>
  <dl class="ev-dl">${items.map(([k, v]) => `<div><dt class="text-body-small text-muted-foreground">${k}</dt><dd class="text-body-small">${esc(v)}</dd></div>`).join('')}</dl>
  ${a.teacher && ROLE !== 'district' && V.cls !== 'all' ? `<p class="text-body-small text-muted-foreground">${esc(a.teacher)}, ${esc(a.rules)}</p>` : ''}</div></section>`;
}

/* ---------- educator Results (15 Dec 2026 direction) ----------
   One header with class and assessment pickers, underline view tabs and a Summary built from the same
   statistics as every other view: score distribution or scoring activity, scoring and completion,
   one AI suggestion, learning insights, this assessment's follow-ups and evidence by standard. */
const TOPIC = {
 past: ['Fractions less than 1', 'Revisit fractions less than 1', 'mark 0 and 1 first, then split that space into equal parts', 'ruler'],
 ticks: ['Equal intervals', 'Revisit equal intervals on a number line', 'fold a paper strip into equal parts and mark 1/2', 'ruler'],
 far: ['Measuring from 0', 'Revisit measuring from 0', 'place the same fraction again, starting at 0', 'ruler'],
 num: ['Equivalent fractions', 'Revisit equivalent fractions', 'use a fraction wall to find fractions that cover the same amount', 'layers'],
 add: ['Equivalent fractions', 'Revisit equivalent fractions', 'compare 2/3 and 3/4 with fraction strips', 'layers'],
 den: ['Comparing unit fractions', 'Revisit comparing unit fractions', 'compare unit fractions with fraction strips', 'layers'],
 same: ['Comparing on one number line', 'Revisit comparing on one number line', 'place both fractions on one number line before comparing them', 'ruler'],
 neg: ['Distance from 0', 'Revisit distance from 0', 'mark distances from 0, including negative values', 'ruler'],
 numbig: ['Common denominators', 'Revisit comparing with common denominators', 'rewrite both fractions with a common denominator first', 'layers']
};
const FRAC = {'1/2':'½','1/3':'⅓','1/4':'¼','3/4':'¾','3/8':'⅜','2/3':'⅔','1/8':'⅛','5/8':'⅝'};
const frac = t => String(t).replace(/\b\d\/\d\b/g, m => FRAC[m] || m);
const learnerWords = t => String(t).replace(/Some students may be/g, 'Learners may be').replace(/\bstudents\b/g, 'learners').replace(/\bStudents\b/g, 'Learners').replace(/\bstudent\b/g, 'learner');
const topicOf = i => TOPIC[i.tag] || [i.title, i.title, '', 'spark'];
const SEEN = 'capEvSeenV1';
const seen = () => store.get(SEEN, []);
const II = {
 bars: '<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
 trend: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"/>',
 chev: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
 ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
 layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'
};
const link = (label, ev, ico = I.arrow) => `<button type="button" class="ev-link text-body-small font-semibold" data-ev="${esc(ev)}">${label}${ico ? icon(ico) : ''}</button>`;
const kpi = (label, value, sub = '') => `<div class="ev-kpi"><span class="text-body-small text-muted-foreground">${label}</span><span class="ev-kpi-value"><strong class="text-heading font-semibold">${value}</strong>${sub ? `<span class="text-body-small text-muted-foreground">${sub}</span>` : ''}</span></div>`;
const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
/* Follow-ups created from this assessment (sample records), plus a draft saved in this browser. */
const FOLLOW = {'Lincoln Middle School|Grade 6A|nl': [{title: 'Placing fractions', learners: 8, submitted: 5, scored: 3, state: 'assigned'}, {title: 'Comparing fractions', learners: 4, state: 'draft'}]};
function followUpsFor(admin) {
 if (!admin) return [];
 const list = (FOLLOW[admin.school + '|' + admin.cls + '|' + admin.form.id] || []).map(f => ({...f}));
 const saved = store.get('capFollowUpV1', null);
 if (saved && saved.sourceId === admin.id && saved.learners?.length) list.unshift({title: saved.title || 'New follow-up', learners: saved.learners.length, state: 'draft'});
 return list.map(f => ({...f, href: f.state === 'draft' ? 'CAP-T07-DraftSaved.dc.html?from=results' : 'CAP-T10-Scheduled.dc.html?from=results'}));
}

function eduShell(admins, cmp, st, form, forms, body) {
 const pick = (key, label, opts, current) => `<div class="popover-wrap ev-pick"><button type="button" class="ev-pick-trigger text-body-base font-semibold" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(label)}: ${esc(current)}"><span class="ev-pick-text">${esc(current)}</span>${icon(II.down)}</button>
  <div class="popover ev-pick-pop" role="dialog" aria-label="${esc(label)}" hidden><input class="input input-md" type="search" placeholder="Search" aria-label="Search ${esc(label.toLowerCase())}" data-pick-search>
  <div class="ev-pick-list">${opts.map(([v, t, sub, on]) => `<button type="button" class="ev-pick-opt" data-ev="pick-${key}:${esc(v)}" data-pick-text="${esc((t + ' ' + sub).toLowerCase())}" aria-pressed="${on}"><span class="text-body-small font-semibold">${esc(t)}</span>${sub ? `<span class="text-body-small text-muted-foreground">${esc(sub)}</span>` : ''}</button>`).join('')}</div>
  <p class="text-body-small text-muted-foreground" data-pick-none hidden>No matches</p></div></div>`;
 const grades = ['4', '5', '6', '7'], cur = V.cls.slice(6, 7), letters = 'ABCDEFGHIJK'.split('');
 const tick = icon('<path d="M20 6 9 17l-5-5"/>');
 const classPick = () => `<div class="popover-wrap ev-pick ev-class-pick"><button type="button" class="btn btn-ghost btn-lg ov-class-trigger ev-class-trigger" aria-haspopup="dialog" aria-expanded="false" aria-label="Class: ${esc(V.cls)}"><span class="ev-pick-text">${esc(V.cls)}</span>${icon(II.down)}</button>
  <div class="popover ov-class-pop" role="dialog" aria-label="Choose a class" hidden><div class="ev-grade-pills" role="group" aria-label="Grade">${grades.map(g => `<button type="button" class="btn btn-outline btn-sm ev-grade-pill" data-ev="pick-grade:${g}" aria-pressed="${g === cur}">Grade ${g}</button>`).join('')}</div>
  ${grades.map(g => `<div class="ov-class-grid" role="group" aria-label="Classes in Grade ${g}" data-grade-grid="${g}" ${g === cur ? '' : 'hidden'}>${letters.map(l => 'Grade ' + g + l).map(c => `<button type="button" class="btn ov-class-tile text-body-base font-semibold" data-ev="pick-cls:${esc(c)}" aria-label="${esc(c)}" aria-pressed="${c === V.cls}">${tick}${esc(c.slice(6))}</button>`).join('')}</div>`).join('')}</div></div>`;
 const ov = V.overview, chk = icon('<path d="M20 6 9 17l-5-5"/>');
 const byMonth = {}; forms.forEach(f => { const k = f.iso.slice(0, 7); (byMonth[k] = byMonth[k] || []).push(f); });
 const monthName = k => MONTHS[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4);
 const formPick = () => `<div class="popover-wrap ev-pick ev-form-pick"><button type="button" class="ev-pick-trigger text-body-base font-semibold" aria-haspopup="dialog" aria-expanded="false" aria-label="Assessment: ${esc(ov ? 'Overview' : form.title)}"><span class="ev-pick-text">${esc(ov ? 'Overview' : form.title)}</span>${icon(II.down)}</button>
  <div class="popover ev-pick-pop ev-form-pop" role="dialog" aria-label="Choose what to show" hidden><button type="button" class="ev-pick-opt ev-pick-optrow" data-ev="pick-form:overview" aria-pressed="${ov}"><span class="text-body-base font-semibold">Overview</span>${ov ? chk : ''}</button>
  <input class="input input-md" type="search" placeholder="Find an assessment" aria-label="Find an assessment" data-pick-search>
  <div class="ev-pick-list">${Object.keys(byMonth).sort().reverse().map(k => `<div class="ev-pick-group" data-pick-group><p class="text-body-small text-muted-foreground ev-pick-head">${monthName(k)}</p>${byMonth[k].map(f => `<button type="button" class="ev-pick-opt ev-pick-optrow" data-ev="pick-form:${esc(f.id)}" data-pick-text="${esc(f.title.toLowerCase())}" aria-pressed="${!ov && f.id === V.form}"><span class="text-body-base font-semibold">${esc(f.title)}${f.scheduled ? ' <span class="badge badge-secondary">Scheduled</span>' : ''}</span><span class="text-body-small text-muted-foreground">${esc(f.date.replace(/ \d{4}$/, ''))}</span></button>`).join('')}</div>`).join('') || '<p class="text-body-small text-muted-foreground">No assessments for this class yet.</p>'}</div>
  <p class="text-body-small text-muted-foreground" data-pick-none hidden>No matches</p></div></div>`;
 const tabs = ov ? TABS.filter(([k]) => ['summary', 'students', 'history'].includes(k)) : TABS;
 return `<div class="ev-actions ev-head"><h1 class="text-heading font-semibold">Results</h1>${btn(icon(I.download) + 'Export CSV', 'csv', 'btn-ghost')}</div>
 <div class="ev-scope" role="group" aria-label="Class and assessment">${classPick()}<span class="ev-vr" aria-hidden="true"></span>${formPick()}
  ${ov ? '' : link('Assessment details', 'details', II.chev)}</div>
 <div class="ev-tabs ev-tabline" role="group" aria-label="Report views">${tabs.map(([k, t]) => `<button type="button" class="ev-tabline-tab text-body-small" data-ev="tab:${k}" aria-pressed="${V.tab === k && V.student < 0}">${t}</button>`).join('')}</div>
 <div class="ev-body" id="ev-body">${body}</div>
 ${ov ? `<p class="text-body-small text-muted-foreground ev-foot ev-ov-foot">Participation and standards coverage describe how much work was assigned, submitted and assessed. They are not achievement scores and are not compared across assessments.</p>` : `<p class="text-body-small text-muted-foreground ev-foot">${form.qs.length} questions provide limited evidence. Consider these results alongside other classroom work, particularly for grading or placement decisions.</p>`}`;
}

const ticksOf = (top, step) => Array.from({length: top / step + 1}, (_, i) => i * step);
function infoPop(st) {
 const left = st.assigned - st.submitted;
 const text = `Statistics use fully scored learners only. ${plural(st.aw, 'submission')} awaiting scoring and ${plural(left, 'learner')} who ${left === 1 ? 'has' : 'have'} not submitted are not counted, and never as zero.${st.unanswered ? ` ${plural(st.unanswered, 'unanswered item')} in submitted work earned no points and ${st.unanswered === 1 ? 'is' : 'are'} counted.` : ''}`;
 return `<span class="popover-wrap ev-info"><button type="button" class="ev-info-btn" aria-haspopup="dialog" aria-expanded="false" aria-label="How these figures are counted">${icon(I.info)}</button><span class="popover" role="dialog" aria-label="How these figures are counted" hidden><span class="text-body-small">${text}</span></span></span>`;
}
let ACT = null;
function actHover(e) {
 const area = e.target.closest('.ev-act-area'); if (!area || !ACT) return;
 const r = area.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
 const t = Math.min(ACT.end, Math.round(ACT.t0 + f * (ACT.t1 - ACT.t0)));
 const n1 = ACT.sub.filter(x => x <= t).length, n2 = ACT.sco.filter(x => x <= t).length;
 const g = area.querySelector('.ev-act-guide'), tip = area.querySelector('.ev-act-tip'), x = (t - ACT.t0) / (ACT.t1 - ACT.t0) * 100;
 g.hidden = tip.hidden = false; g.style.setProperty('--x', x + '%'); tip.style.setProperty('--x', x + '%');
 tip.dataset.side = x > 60 ? 'left' : 'right';
 tip.innerHTML = `<strong class="font-semibold">${hhmm(t)}</strong><span>Submitted ${n1} of ${ACT.assigned}</span><span>Fully scored ${n2} of ${ACT.assigned}</span>`;
}
function actLeave(e) { const area = e.target.closest?.('.ev-act-area'); if (area) area.querySelectorAll('.ev-act-guide, .ev-act-tip').forEach(n => { n.hidden = true; }); }
/* Item responses: per item, how many fully scored learners answered correctly, earned partial credit,
   answered incorrectly or left the item unanswered. */
function itemCard(rows, st, form) {
 const items = form.qs.map((q, qi) => ({q, qi, s: questionStats(rows, form, qi)}));
 const hasPartial = items.some(x => x.s.partial), hasUn = items.some(x => x.s.unanswered);
 const legend = [['ok', 'Correct'], ...(hasPartial ? [['part', 'Partial credit']] : []), ['bad', 'Incorrect'], ...(hasUn ? [['un', 'Unanswered']] : [])];
 const meta = `<p class="ev-meta text-body-small text-muted-foreground"><span>${plural(st.scored, 'fully scored learner')}</span><span>${plural(form.qs.length, 'item')}</span><span class="ev-meta-info">${plural(form.max, 'possible point')}${infoPop(st)}</span></p>`;
 const head = `<div class="ev-row ev-spread ev-ir-head"><h2 class="text-body-base font-semibold">Item responses</h2>${meta}</div>`;
 if (!st.scored) return `<section class="card ev-card ev-ir" aria-label="Item responses"><div class="card-content ev-stack">${head}<p class="text-body-base">No fully scored learners yet. Item responses appear once submitted work is fully scored. Missing or unscored work is never counted as zero.</p></div></section>`;
 const worst = items.reduce((a, b) => b.s.none > a.s.none ? b : a, items[0]), ties = items.filter(x => x.s.none === worst.s.none);
 const tieText = ties.length === 1 ? `<span class="font-semibold">Item ${worst.qi + 1}</span> had the most incorrect answers (${worst.s.none} of ${worst.s.n}).` : `<span class="font-semibold">Items ${ties.slice(0, -1).map(x => x.qi + 1).join(', ')} and ${ties.at(-1).qi + 1}</span> each had ${worst.s.none} incorrect answers out of ${worst.s.n}.`;
 const segs = s => [['ok', s.full, 'correct'], ['part', s.partial, 'partial credit'], ['bad', s.none, 'incorrect'], ['un', s.unanswered, 'unanswered']].filter(x => x[1] > 0);
 return `<section class="card ev-card ev-ir" aria-label="Item responses"><div class="card-content ev-stack">${head}
  <ul class="ev-ilegend" aria-label="Key">${legend.map(([k, l]) => `<li><span class="ev-iseg-key ev-iseg-${k}" aria-hidden="true"></span><span class="text-body-small">${l}</span></li>`).join('')}</ul>
  <ul class="ev-items">${items.map(({q, qi, s}) => `<li><button type="button" class="ev-item-row" data-ev="item:${qi}" aria-label="${esc(`Item ${qi + 1}, ${q.name}: ` + segs(s).map(x => x[1] + ' ' + x[2]).join(', ') + '. Review this item.')}"><span class="ev-item-num text-body-small" aria-hidden="true">${qi + 1}</span><span class="ev-item-name text-body-small" aria-hidden="true">${esc(q.name)}</span><span class="ev-item-bar" aria-hidden="true">${segs(s).map(([k, n]) => `<span class="ev-iseg ev-iseg-${k} text-body-small font-semibold" style="flex-grow:${n}">${n}</span>`).join('')}</span></button></li>`).join('')}</ul>
  <div class="ev-row ev-spread ev-item-foot">${worst.s.none ? `<p class="text-body-small">${tieText}</p><button type="button" class="btn btn-ghost ev-btn-grey" data-ev="item:${worst.qi}">Review item ${worst.qi + 1}${icon(I.arrow)}</button>` : '<p class="text-body-small">No item had incorrect answers.</p>'}</div>
 </div></section>`;
}
/* Cumulative submitted and fully scored learners over the assessment day, as steps. */
function stepChart(rows, st, admin) {
 const sub = rows.filter(s => s.submittedAt != null).map(s => s.submittedAt).sort((a, b) => a - b);
 const sco = rows.filter(s => s.status === 'sc' && s.scoredAt != null).map(s => s.scoredAt).sort((a, b) => a - b);
 if (!admin || !admin.timing || !sub.length) { ACT = null; return '<p class="text-body-small text-muted-foreground">Scoring activity appears once learners submit work with recorded times.</p>'; }
 const t0 = Math.floor(sub[0] / 60) * 60, end = Math.max(sub.at(-1), sco.at(-1) || 0), t1 = Math.max(t0 + 60, Math.ceil(end / 60) * 60);
 const top = st.assigned, X = t => ((t - t0) / (t1 - t0) * 1000).toFixed(1), Y = n => (200 - n / top * 200).toFixed(1);
 const step = list => 'M0 200 ' + list.map((t, i) => `L${X(t)} ${Y(i)} L${X(t)} ${Y(i + 1)}`).join(' ') + ` L${X(end)} ${Y(list.length)}`;
 const ps = step(sub), pc = sco.length ? step(sco) : '';
 ACT = {t0, t1, end, sub, sco, assigned: st.assigned};
 const hours = []; for (let h = t0; h <= t1; h += 60) hours.push(h);
 return `<div class="ev-act ev-act-sm" role="img" aria-label="${esc(`By ${hhmm(end)}, ${sub.length} of ${st.assigned} learners had submitted and ${sco.length} were fully scored.`)}">
  <div class="ev-plot ev-act-plot">${[0, Math.round(top / 2), top].map(v => `<span class="ev-tick" style="--at:${v / top}"><span class="text-body-small text-muted-foreground">${v}</span></span>`).join('')}
   <div class="ev-act-area"><svg class="graphic" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ev-act-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent-100)" stop-opacity=".7"/><stop offset="1" stop-color="var(--accent-100)" stop-opacity=".25"/></linearGradient></defs>
    <path class="ev-act-fill" d="${ps} L${X(end)} 200 Z"/><path class="ev-act-sub" d="${ps}" vector-effect="non-scaling-stroke"/>${pc ? `<path class="ev-act-scored" d="${pc}" vector-effect="non-scaling-stroke"/>` : ''}</svg>
    ${sco.length ? `<span class="ev-act-dot ev-act-dot-scored" style="--x:${X(end) / 10}%;--y:${Y(sco.length) / 2}%"></span>` : ''}
    <span class="ev-act-guide" hidden></span><span class="ev-act-tip text-body-small" hidden></span></div></div>
  <div class="ev-act-x">${hours.map(h => `<span class="text-body-small text-muted-foreground" style="--x:${X(h) / 10}%">${hhmm(h)}</span>`).join('')}</div></div>`;
}
function scoringCard(rows, st, admin) {
 const notSub = st.ns + st.ip;
 const parts = [['sc', 'Fully scored', st.scored, 'tab:students'], ['aw', 'Awaiting scoring', st.aw, st.pending ? 'score-next' : 'tab:students'], ['ns', 'Not submitted', notSub, 'tab:students']];
 let x = 0; const bar = parts.filter(p => p[2]).map(([k, , n]) => { const w = n / (st.assigned || 1) * 1000, seg = `<line class="ev-ov-seg ev-ov-seg-${k}" x1="${(x + 4).toFixed(1)}" y1="5" x2="${Math.max(x + 4, x + w - 4).toFixed(1)}" y2="5" vector-effect="non-scaling-stroke"/>`; x += w; return seg; }).join('');
 return `<section class="card ev-card ev-sc-card" aria-labelledby="ev-sc-title"><div class="card-content">
  <h2 class="sr-only" id="ev-sc-title">Scoring and completion</h2>
  <div class="ev-sc-tabs" role="group" aria-label="Card view"><button type="button" class="ev-sc-tab text-body-base" data-ev="sc-tab:status" aria-pressed="${V.scTab !== 'activity'}">Scoring &amp; completion</button><button type="button" class="ev-sc-tab text-body-base" data-ev="sc-tab:activity" aria-pressed="${V.scTab === 'activity'}">Activity</button></div>
  ${V.scTab === 'activity' ? `<ul class="ev-legend-line ev-legend-sm" aria-label="Series"><li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-sc" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small text-muted-foreground">Submitted</span></li><li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-done" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small text-muted-foreground">Scored</span></li></ul>
  ${stepChart(rows, st, admin)}<p class="text-body-small text-muted-foreground">${st.submitted} of ${st.assigned} submitted and ${st.scored} fully scored. Times are illustrative.</p></div></section>` : ''}
  ${V.scTab === 'activity' ? '' : `<div class="ev-row ev-spread ev-sc-big"><p><strong class="text-heading font-semibold">${st.submitted}</strong> <span class="text-body-base text-muted-foreground">of ${st.assigned} submitted</span></p><strong class="text-heading font-semibold">${pct(st.submitted, st.assigned)}</strong></div>
  <div class="ev-progress" role="img" aria-label="${esc(parts.map(p => p[2] + ' ' + p[1].toLowerCase()).join(', '))}"><svg class="graphic" viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true">${bar}</svg></div>
  <ul class="ev-sc-rows">${parts.map(([k, l, n, ev]) => `<li><button type="button" class="ev-sc-row" data-ev="${ev}"><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-${k}" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-base ev-grow">${l}</span><span class="text-body-base font-semibold">${n}</span>${icon(II.chev)}</button></li>`).join('')}</ul>
  <div class="ev-row ev-spread ev-sc-foot">${st.scored ? link('Score distribution', 'scoredetails') : '<span></span>'}${st.pending ? `<button type="button" class="btn btn-lg" data-ev="score-next">Score ${plural(st.pending, 'response')}${icon(I.arrow)}</button>` : ''}</div>
 </div></section>`}`;
}
function openActivity() {
 const form = FORMS[V.form], admins = scopeAdmins(), cmp = comparable(admins), rows = rowsOf(cmp.main), st = stats(rows, form), admin = cmp.main[0] || admins[0];
 openSheet('Scoring activity', `<div class="ev-sheet-body"><div class="ev-stack ev-tight"><p class="ev-meta text-body-small text-muted-foreground"><span>${esc(V.cls)}</span><span>${esc(form.title)}</span><span>${esc(form.date)}</span></p><h3 class="text-heading font-semibold">Submitted and scored over time</h3></div>
  <ul class="ev-legend-line ev-legend-sm" aria-label="Series"><li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-sc" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small text-muted-foreground">Submitted</span></li><li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-done" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small text-muted-foreground">Scored</span></li></ul>
  ${stepChart(rows, st, admin)}<p class="text-body-small text-muted-foreground">${st.submitted} of ${st.assigned} learners submitted and ${st.scored} are fully scored. Times are illustrative in this prototype.</p></div>
  <div class="ev-sheet-foot"><button type="button" class="ev-link text-body-small font-semibold" data-close>Back to summary</button></div>`);
}
/* Score details slide-out: the distribution of fully scored learners and the statistics behind it. */
function openScoreDetails() {
 const form = FORMS[V.form], admins = scopeAdmins(), cmp = comparable(admins), rows = rowsOf(cmp.main), st = stats(rows, form);
 const size = form.max + 1 <= 6 ? 1 : Math.ceil((form.max + 1) / 6), bins = [];
 for (let hi = form.max; hi >= 0; hi -= size) { const lo = Math.max(0, hi - size + 1); bins.push({lo, hi, n: sum(st.dist.slice(lo, hi + 1)), label: lo === hi ? plural(hi, 'point') : `${lo}–${hi} points`}); }
 const cls = i => i === bins.length - 1 ? 5 : Math.min(i, 4);
 const total = st.scored || 1, gap = 3, R = 50;
 let a = -90; const pt = d => [60 + R * Math.cos(d * Math.PI / 180), 60 + R * Math.sin(d * Math.PI / 180)].map(v => v.toFixed(2)).join(' ');
 const arcs = bins.map((b, i) => { if (!b.n) return ''; const span = b.n / total * 360, s = a + (st.scored === b.n ? 0 : gap / 2), e = a + span - (st.scored === b.n ? 0.01 : gap / 2); a += span; return `<path class="ev-sc ev-sc-${cls(i)}" d="M${pt(s)} A${R} ${R} 0 ${e - s > 180 ? 1 : 0} 1 ${pt(e)}" stroke-width="12"/>`; }).join('');
 const left = [st.ns ? `${plural(st.ns, 'learner')} who ${st.ns === 1 ? 'hasn’t' : 'haven’t'} started` : '', st.ip ? `${st.ip} still in progress` : '', st.aw ? `${st.aw} awaiting scoring` : ''].filter(Boolean);
 const excluded = left.length ? `The ${left.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${left.length === 1 && st.ns + st.ip + st.aw === 1 ? 'is' : 'are'} excluded. Their work doesn’t count as zero.` : 'Every assigned learner is fully scored.';
 const statRow = (t, d, v) => `<div class="ev-sd-stat"><div class="ev-stack ev-tight"><dt class="text-body-base font-semibold">${t}</dt><dd class="text-body-small text-muted-foreground">${d}</dd></div><dd class="text-heading font-semibold">${v}</dd></div>`;
 const body = st.scored ? `<div class="ev-sd-top"><div class="ev-sd-donut"><svg class="graphic" viewBox="0 0 120 120" aria-hidden="true">${arcs}</svg><p class="ev-ring-centre"><strong class="text-heading font-semibold">${st.scored}</strong><span class="text-body-small text-muted-foreground">fully scored</span></p></div>
  <div class="ev-sd-table" role="table" aria-label="Score distribution"><div class="ev-sd-row ev-sd-headrow" role="row"><span role="columnheader" class="text-body-small text-muted-foreground">Score</span><span role="columnheader" class="text-body-small text-muted-foreground">Learners</span><span role="columnheader" class="text-body-small text-muted-foreground">Share</span><span role="columnheader"><span class="sr-only">Show learners</span></span></div>
  ${bins.map((b, i) => `<div class="ev-sd-row" role="row"><span role="cell" class="ev-row"><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-sc ev-sc-${cls(i)}" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small font-semibold">${b.label}</span></span><span role="cell" class="text-body-small font-semibold">${b.n}</span><span role="cell" class="text-body-small text-muted-foreground">${pct(b.n, st.scored)}</span><span role="cell">${b.n ? `<button type="button" class="ev-link ev-link-muted" data-ev-sheet="bin:${b.lo}:${b.hi}" aria-label="Show the ${plural(b.n, 'learner')} with ${b.label}">${icon(II.chev)}</button>` : ''}</span></div>`).join('')}</div></div>
  <dl class="ev-sd-stats">${statRow('Average score', `Average across the ${plural(st.scored, 'scored learner')}.`, one(st.avg) + ' of ' + form.max)}${statRow('Median score', 'The middle score when ordered by points.', one(st.median) + ' of ' + form.max)}${statRow('Score range', 'Lowest and highest scores recorded.', st.min + ' to ' + st.max)}${statRow('Percent of points earned', `${sum(st.scores)} of ${st.scored * form.max} available points across all scored work.`, pct(sum(st.scores), st.scored * form.max))}</dl>
  <p class="ev-sd-note text-body-small">${excluded}</p>`
  : `<p class="text-body-base">No fully scored learners yet. ${excluded}</p>`;
 const d = openSheet('Score details', `<div class="ev-sheet-body"><div class="ev-stack ev-tight"><p class="ev-meta text-body-small text-muted-foreground"><span>${esc(V.cls)}</span><span>${esc(form.title)}</span><span>${esc(form.date)}</span><span>${esc(cmp.version)}</span></p><h3 class="text-heading font-semibold">Score distribution</h3></div>
  <p class="ev-meta text-body-small text-muted-foreground"><span>${st.scored} of ${plural(st.assigned, 'learner')} fully scored</span><span>${plural(form.qs.length, 'item')}</span><span>${plural(form.max, 'possible point')}</span></p>${body}</div>
  <div class="ev-sheet-foot"><button type="button" class="ev-link text-body-small font-semibold" data-close>Back to summary</button><button type="button" class="btn btn-lg" data-ev-sheet="tab:students">View learners${icon(I.arrow)}</button></div>`);
 sheetRoutes(d);
}
/* Item slide-out: the item itself, how learners answered it and any suggestion tied to it. */
function openItem(qi) {
 const admin = scopeAdmins()[0]; if (!admin) return;
 const form = admin.form, q = form.qs[qi], s = questionStats(admin.students, form, qi);
 const ins = insights(admin).filter(i => i.qi === qi && i.kind === 'pattern' && !dismissed().includes(i.id)).sort((a, b) => b.students.length - a.students.length)[0];
 const choices = q.kind === 'mc'
  ? q.options.map((o, i) => ({key: letter(i), label: frac(o.t), n: s.options[i].length, ok: i === q.key, ev: `q:${qi}:${i}`}))
  : [{key: q.pts, label: 'Full credit', n: s.full, ok: true, ev: `q:${qi}`}, {key: 1, label: 'Partial credit', n: s.partial, ev: `q:${qi}`}, {key: 0, label: 'No credit', n: s.none, ev: `q:${qi}`}];
 if (s.unanswered) choices.push({key: '–', label: 'Unanswered', n: s.unanswered, ev: `q:${qi}`});
 const line = q.line ? `<div class="ev-nline" aria-hidden="true"><svg class="graphic" viewBox="0 0 400 40">${'<line class="ev-nl" x1="10" y1="16" x2="390" y2="16"/>' + Array.from({length: q.line + 1}, (_, i) => `<line class="ev-nl" x1="${10 + i * 380 / q.line}" y1="6" x2="${10 + i * 380 / q.line}" y2="26"/>`).join('') + (q.mark != null ? `<circle class="ev-nl-halo" cx="${10 + q.mark * 380}" cy="16" r="11"/><circle class="ev-nl-dot" cx="${10 + q.mark * 380}" cy="16" r="6"/>` : '')}</svg><div class="ev-nline-labels text-body-base font-semibold"><span>0</span><span>1</span></div></div>` : '';
 const correct = q.kind === 'mc' ? `Correct answer: ${letter(q.key)} (${frac(q.options[q.key].t)})` : `Full credit: ${q.rubric[q.pts].replace(/^Full credit: /, '')}`;
 const action = () => frac(learnerWords(store.get(EDITS, {})[ins.id] || ins.action));
 const opt = ins ? q.options[ins.oi] : null;
 const nav = `<span class="ev-item-nav"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-item-nav="${qi - 1}" aria-label="Previous item" ${qi ? '' : 'disabled'}>${icon('<path d="m15 18-6-6 6-6"/>')}</button><button type="button" class="btn btn-ghost btn-icon btn-sm" data-item-nav="${qi + 1}" aria-label="Next item" ${qi < form.qs.length - 1 ? '' : 'disabled'}>${icon('<path d="m9 18 6-6-6-6"/>')}</button></span>`;
 const d = openSheet(`<span class="ev-item-pos">${nav}<span>Item ${qi + 1} of ${form.qs.length}</span></span>`, `<div class="ev-sheet-body">
  <div class="ev-stack ev-tight"><p class="ev-meta text-body-small text-muted-foreground"><span>${esc(admin.cls)}</span><span>${esc(form.title)}</span><span>${esc(form.date)}</span><span>${esc(admin.version)}</span></p><h3 class="text-heading font-semibold">${esc(q.name)}</h3></div>
  <div class="ev-q-box"><p class="text-body-base font-semibold">${esc(frac(q.prompt))}</p>${line}</div>
  <div class="ev-stack"><div class="ev-row ev-spread"><h4 class="text-body-base font-semibold">${q.kind === 'mc' ? 'Answer choices' : 'Scores awarded'}</h4><span class="text-body-small text-muted-foreground">${plural(s.n, 'response')}</span></div>
   <ul class="ev-choices">${choices.map(c => `<li><button type="button" class="ev-choice" data-ev-sheet="${c.ev}" aria-label="${esc(`${c.key} ${c.label}: ${plural(c.n, 'learner')}${c.ok ? ', correct' : ''}. Show these responses.`)}"><span class="ev-choice-key text-body-small" aria-hidden="true">${c.key}</span><span class="ev-choice-label text-body-base font-semibold" aria-hidden="true">${esc(c.label)}</span><svg class="graphic ev-choice-bar" viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true"><line class="ev-bar-track" x1="0" y1="4" x2="1000" y2="4" vector-effect="non-scaling-stroke"/>${c.n ? `<line class="ev-bar-fill ${c.ok ? 'ev-bar-ok' : 'ev-bar-other'}" x1="0" y1="4" x2="${(c.n / (s.n || 1) * 1000).toFixed(1)}" y2="4" vector-effect="non-scaling-stroke"/>` : ''}</svg><span class="ev-choice-n text-body-small" aria-hidden="true">${c.ok ? icon('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>', 'icon ev-ok') : ''}${plural(c.n, 'learner')}</span>${icon(II.chev)}</button></li>`).join('')}</ul>
   <p class="ev-correct text-body-small">${icon('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>', 'icon ev-ok')}${esc(correct)}</p></div>
  ${ins ? `<section class="ev-ai-box" aria-label="AI suggestion"><div class="ev-row ev-spread"><span class="ev-ai-label ev-row text-body-small font-semibold">${icon(I.spark)}AI suggestion</span><button type="button" class="ev-link text-body-small font-semibold" data-item-edit>${icon(I.pen)}Edit</button></div>
   <h4 class="text-body-base font-semibold">${ins.students.length} learners chose ${frac(opt.t)} instead of ${frac(q.options[q.key].t)}</h4>
   <p class="text-body-base text-muted-foreground">${esc(learnerWords(opt.why).replace(/^Learners may be/, 'They may be'))} <span data-action-text>${esc(action())}</span></p>
   <p class="text-body-small text-muted-foreground">A suggestion to review. It does not establish why learners answered this way.</p></section>` : ''}
 </div>
 <div class="ev-sheet-foot"><button type="button" class="ev-link text-body-small font-semibold" data-ev-sheet="q:${qi}">View all responses</button>${ins ? `<button type="button" class="btn btn-lg" data-sheet-group="${esc(ins.id)}">Review ${plural(ins.students.length, 'learner')}${icon(I.arrow)}</button>` : ''}</div>`);
 sheetRoutes(d, () => {
  const p = d.querySelector('[data-action-text]'); if (!p || d.querySelector('[data-item-box]')) return;
  const f = document.createElement('div'); f.className = 'field'; f.dataset.itemBox = '';
  f.innerHTML = `<label class="label" for="ev-item-edit">Suggested follow-up</label><textarea class="textarea" id="ev-item-edit" rows="3">${esc(p.textContent)}</textarea><div class="ev-row"><button type="button" class="btn btn-sm" data-save>Save</button><button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancel</button></div>`;
  p.closest('p').after(f); f.querySelector('textarea').focus();
  f.querySelector('[data-save]').onclick = ev => { ev.stopPropagation(); const edits = store.get(EDITS, {}); edits[ins.id] = f.querySelector('textarea').value.trim() || undefined; store.set(EDITS, edits); p.textContent = action(); f.remove(); draw(); };
  f.querySelector('[data-cancel]').onclick = ev => { ev.stopPropagation(); f.remove(); };
 });
}
/* Buttons in a slide-out that lead into the report close it and run the same action as on the page. */
function sheetRoutes(d, onEdit) {
 d.onclick = e => {
  const el = e.target.closest('button'); if (!el) return;
  if (el.dataset.evSheet) { d.close(); const b = document.createElement('button'); b.type = 'button'; b.dataset.ev = el.dataset.evSheet; b.hidden = true; host.append(b); b.click(); b.remove(); host.querySelector('#ev-body')?.scrollIntoView({block: 'start'}); }
  else if (el.dataset.sheetGroup) { d.close(); openGroup(el.dataset.sheetGroup); }
  else if (el.hasAttribute('data-item-edit') && onEdit) onEdit();
  else if (el.dataset.itemNav != null) { openItem(+el.dataset.itemNav); d.querySelector(`[data-item-nav="${el.dataset.itemNav < 0 ? 0 : el.dataset.itemNav}"]`); const b = d.querySelector(`[data-item-nav="${+el.dataset.itemNav + (el.getAttribute('aria-label') === 'Next item' ? 1 : -1)}"]`); (b && !b.disabled ? b : d.querySelector('[data-item-nav]:not([disabled])'))?.focus(); }
 };
}

/* ---------- class overview: the default Results view for a class across the year ----------
   Participation and standards coverage only. No achievement or growth comparison across assessments. */
const NOW_MONTH = 11;
const SUBJECT_STDS = {
 Mathematics: [['RP.A.1','Ratio language'],['RP.A.2','Unit rates'],['RP.A.3','Ratio reasoning'],['NS.A.1','Dividing fractions'],['NS.B.2','Multi-digit division'],['NS.B.3','Decimal operations'],['NS.B.4','Factors and multiples'],['NS.C.5','Positive and negative numbers'],['NS.C.6','Number line placement'],['NS.C.7a','Comparing rational numbers'],['NS.C.7b','Ordering rational numbers'],['NS.C.8','Coordinate plane problems'],['EE.A.1','Exponents'],['EE.A.2','Writing expressions'],['EE.A.3','Equivalent expressions'],['EE.A.4','Identifying equivalence'],['EE.B.5','Solving as a process'],['EE.B.6','Variables'],['EE.B.7','One-step equations'],['EE.B.8','Inequalities'],['EE.C.9','Dependent variables'],['G.A.1','Area of polygons'],['G.A.2','Volume of prisms'],['G.A.3','Polygons on the plane'],['G.A.4','Nets and surface area'],['SP.A.1','Statistical inquiry'],['SP.A.2','Distributions'],['SP.A.3','Centre and spread'],['SP.B.4','Data displays'],['SP.B.5','Summarising data']],
 'English Language Arts': [['RL.1','Citing text evidence'],['RL.2','Theme'],['RL.3','Plot and character'],['RL.4','Word meaning in context'],['RL.5','Text structure'],['RL.6','Point of view'],['RL.7','Comparing media'],['RL.9','Comparing genres'],['RI.1','Evidence in informational text'],['RI.2','Central idea'],['RI.3','Key individuals and events'],['RI.4','Technical language'],['RI.5','Sections and structure'],['RI.6','Author purpose'],['RI.7','Integrating information'],['RI.8','Evaluating arguments'],['W.1','Argument writing'],['W.2','Informative writing'],['W.3','Narrative writing'],['W.4','Clear writing'],['W.7','Short research'],['W.8','Gathering sources'],['W.9','Drawing evidence'],['L.1','Grammar'],['L.2','Capitals and punctuation'],['L.4','Unknown words'],['L.5','Figurative language'],['L.6','Academic vocabulary']],
 Science: [['PS1-1','Atomic structure'],['PS1-2','Chemical reactions'],['PS1-4','Thermal energy and particles'],['PS2-1','Newton’s third law'],['PS2-2','Motion and force'],['PS3-1','Kinetic energy'],['PS3-3','Energy transfer'],['PS3-4','Temperature and energy'],['PS4-1','Wave properties'],['PS4-2','Wave interactions'],['LS1-1','Cells'],['LS1-2','Cell parts'],['LS1-3','Body systems'],['LS1-6','Photosynthesis'],['LS2-1','Resources and populations'],['LS2-3','Energy in ecosystems'],['ESS1-1','Earth–Moon–Sun system'],['ESS1-3','Scale of the solar system'],['ESS2-1','Rock cycle'],['ESS2-4','Water cycle'],['ESS3-1','Natural resources'],['ESS3-3','Human impact'],['ETS1-1','Defining problems'],['ETS1-2','Evaluating solutions']]
};
const stdCode = (subject, g, c) => subject === 'Mathematics' ? g + '.' + c : subject === 'Science' ? 'MS-' + c : c.replace(/\./, '.' + g + '.');
const classSize = cls => (SCHOOLS[0].classes.find(c => c[0] === cls) || [])[2] || 22 + hash(cls) % 9;
function yearOf(cls) {
 const L = classSize(cls);
 const months = MONTHS.map((name, m) => {
  // 21 Dec: October to December count the assessments History lists; earlier months are illustrative.
  if (m >= 9 && m <= NOW_MONTH) {
   const st = [...adminsFor(MY_SCHOOL, cls).filter(a => !a.form.scheduled), ...pastFor(cls)].filter(a => +a.form.iso.slice(5, 7) === m + 1).map(a => stats(a.students, a.form)), add = k => sum(st.map(x => x[k]));
   return {m, name, n: st.length, L, assigned: add('assigned'), submitted: add('submitted'), scored: add('scored'), aw: add('aw'), ip: add('ip'), ns: add('ns'), closed: m !== NOW_MONTH};
  }
  const h = hash(cls + '|' + m), n = 5 + h % 3, assigned = n * L;
  const rate = Math.min(.97, Math.max(.52, .6 + m * .028 + ((h >> 5) % 11 - 5) / 100));
  const submitted = Math.round(rate * assigned), open = assigned - submitted;
  return {m, name, n, L, assigned, submitted, scored: submitted, aw: 0, ip: 0, ns: open, closed: true};
 });
 return {L, months, assigned: sum(months.map(x => x.assigned)), submitted: sum(months.map(x => x.submitted)), n: sum(months.map(x => x.n))};
}
function coverageOf(cls, subject) {
 const g = cls.slice(6, 7), list = SUBJECT_STDS[subject], total = list.length, covered = Math.round(total * .8);
 const order = list.map((s, i) => ({s, i, k: hash(cls + subject + s[0])})).sort((a, b) => a.k - b.k);
 return {total, stds: order.map((o, j) => ({code: stdCode(subject, g, o.s[0]), name: o.s[1], first: j < covered ? Math.min(NOW_MONTH, Math.floor(j / covered * 12)) : null}))};
}
function ovChart(values, max, ticks, fmt, step, sel, label) {
 const W = 1200, H = 240, X = m => (m + .5) / 12 * W, Y = v => H - v / max * H;
 const pts = values.map((v, m) => [X(m), Y(v)]);
 const line = step ? pts.map(([x, y], i) => i ? `L${x.toFixed(1)} ${pts[i - 1][1].toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') : pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
 const area = `${line} L${pts.at(-1)[0].toFixed(1)} ${H} L${pts[0][0].toFixed(1)} ${H} Z`;
 return `<div class="ev-ov-chart">
  <div class="ev-plot ev-ov-plot">${ticks.map(v => `<span class="ev-tick" style="--at:${v / max}"><span class="text-body-small">${fmt(v)}</span></span>`).join('')}
   <div class="ev-act-area"><svg class="graphic" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="ev-ov-hatch" width="9" height="${H}" patternUnits="userSpaceOnUse"><line class="ev-ov-hatch" x1="4.5" y1="0" x2="4.5" y2="${H}" vector-effect="non-scaling-stroke"/></pattern><clipPath id="ev-ov-clip"><path d="${area}"/></clipPath></defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ev-ov-hatch)" clip-path="url(#ev-ov-clip)"/><path class="ev-ov-line" d="${line}" vector-effect="non-scaling-stroke"/></svg>
    <span class="ev-ov-guide" style="--x:${X(sel) / W * 100}%;--y:${Y(values[sel]) / H * 100}%"></span>
    ${pts.map(([x, y], m) => `<span class="ev-ov-pt${m === sel ? ' is-on' : ''}" style="--x:${x / W * 100}%;--y:${y / H * 100}%"></span>`).join('')}
    <span class="ev-ov-flag text-body-small font-semibold" style="--x:${X(sel) / W * 100}%;--y:${Y(values[sel]) / H * 100}%">${fmt(values[sel])}</span></div></div>
  <div class="ev-ov-months" role="group" aria-label="Choose a month">${MONTHS.map((name, m) => `<button type="button" class="ev-ov-month text-body-small" data-ev="ov-month:${m}" aria-pressed="${m === sel}" aria-label="${esc(name + ': ' + label(m))}">${name.slice(0, 3)}</button>`).join('')}</div></div>`;
}
function classOverview() {
 const measure = V.measure || 'participation', sel = V.month ?? NOW_MONTH, yr = yearOf(V.cls), mo = yr.months[sel];
 const measures = [['participation', 'Class participation'], ['coverage', 'Standards coverage']];
 const measurePick = `<div class="popover-wrap ev-measure"><button type="button" class="ev-measure-trigger text-body-base font-semibold" aria-haspopup="dialog" aria-expanded="false" aria-label="Measure: ${measures.find(x => x[0] === measure)[1]}">${measures.find(x => x[0] === measure)[1]}${icon(II.down)}</button>
  <div class="popover ev-pick-pop ev-measure-pop" role="dialog" aria-label="Choose a measure" hidden><div class="ev-pick-list">${measures.map(([k, t]) => `<button type="button" class="ev-pick-opt ev-pick-optrow" data-ev="ov-measure:${k}" aria-pressed="${k === measure}"><span class="text-body-base font-semibold">${t}</span>${k === measure ? icon('<path d="M20 6 9 17l-5-5"/>') : ''}</button>`).join('')}</div></div></div>`;
 const nav = `<span class="ev-row ev-ov-nav"><button type="button" class="btn btn-outline btn-icon btn-sm" data-ev="ov-month:${sel - 1}" aria-label="Previous month" ${sel ? '' : 'disabled'}>${icon('<path d="m15 18-6-6 6-6"/>')}</button><button type="button" class="btn btn-outline btn-icon btn-sm" data-ev="ov-month:${sel + 1}" aria-label="Next month" ${sel < NOW_MONTH ? '' : 'disabled'}>${icon('<path d="m9 18 6-6-6-6"/>')}</button></span>`;
 let left, right;
 if (measure === 'participation') {
  const values = yr.months.map(x => Math.round(100 * x.submitted / x.assigned));
  left = `<section class="card ev-card ev-ov" aria-label="Class participation"><div class="card-content">
   <div class="ev-row ev-spread">${measurePick}<p class="ev-meta text-body-small"><span>${plural(yr.L, 'learner')}</span><span>${plural(yr.n, 'assessment')}</span></p></div>
   <div class="ev-ov-big"><strong class="text-heading font-semibold">${pct(yr.submitted, yr.assigned)}</strong><div class="ev-stack ev-tight"><span class="text-body-base font-semibold">Submission rate this year</span><span class="text-body-small text-muted-foreground">${yr.submitted} of ${yr.assigned} assignments submitted</span></div></div>
   ${ovChart(values, 100, [0, 25, 50, 75, 100], v => v + '%', false, sel, m => values[m] + '% submitted')}</div></section>`;
  const parts = [['sc', 'Fully scored', mo.scored], ['aw', 'Awaiting scoring', mo.aw], ['ip', 'In progress', mo.ip], ['ns', mo.closed ? 'Not submitted' : 'Not started', mo.ns]];
  let x = 0; const bar = parts.filter(p => p[2]).map(([k, , n]) => { const w = n / mo.assigned * 1000, seg = `<line class="ev-ov-seg ev-ov-seg-${k}" x1="${(x + 3).toFixed(1)}" y1="5" x2="${Math.max(x + 3, x + w - 3).toFixed(1)}" y2="5" vector-effect="non-scaling-stroke"/>`; x += w; return seg; }).join('');
  right = `<section class="card ev-card ev-ov-month-card" aria-labelledby="ev-ov-m"><div class="card-content ev-stack">
   <div class="ev-row ev-spread"><h2 class="text-body-base font-semibold" id="ev-ov-m">${mo.name}</h2>${nav}</div>
   <p class="ev-meta text-body-small text-muted-foreground"><span>${plural(mo.n, 'assessment')}</span><span>${plural(mo.L, 'learner')}</span></p>
   <div class="ev-row ev-spread ev-sc-big"><p><strong class="text-heading font-semibold">${pct(mo.submitted, mo.assigned)}</strong> <span class="text-body-base text-muted-foreground">submitted</span></p><span class="text-body-small text-muted-foreground">${mo.submitted} of ${mo.assigned}</span></div>
   <div class="ev-progress" role="img" aria-label="${esc(parts.map(p => p[2] + ' ' + p[1].toLowerCase()).join(', '))}"><svg class="graphic" viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true">${bar}</svg></div>
   <ul class="ev-ring-legend ev-ov-legend" aria-label="Assignments by status">${parts.map(([k, l, n]) => `<li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-${k}" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-base">${l}</span><span class="text-body-base font-semibold">${n}</span></li>`).join('')}</ul>
   ${mo.aw ? `<a class="btn btn-lg ev-ov-cta" href="CAP-T14-ScoringQueue.dc.html?class=${encodeURIComponent(V.cls)}">Score ${plural(mo.aw, 'submission')}${icon(I.arrow)}</a>` : `<p class="text-body-small text-muted-foreground ev-ov-cta">${mo.closed ? 'Every submission from this month is scored.' : 'Nothing is waiting to be scored.'}</p>`}
  </div></section>`;
 } else {
  const subject = V.subject || 'Mathematics', cov = coverageOf(V.cls, subject), cum = MONTHS.map((_, m) => cov.stds.filter(s => s.first != null && s.first <= m).length);
  const fresh = cov.stds.filter(s => s.first === sel), done = cum[sel];
  const subjPick = `<div class="popover-wrap popover-end ev-subj"><button type="button" class="btn btn-outline btn-sm ev-subj-btn" aria-haspopup="dialog" aria-expanded="false" aria-label="Subject: ${esc(subject)}">${esc(subject)}${icon(II.down)}</button>
   <div class="popover ev-pick-pop ev-measure-pop" role="dialog" aria-label="Choose a subject" hidden><div class="ev-pick-list">${Object.keys(SUBJECT_STDS).map(s => `<button type="button" class="ev-pick-opt ev-pick-optrow" data-ev="ov-subject:${esc(s)}" aria-pressed="${s === subject}"><span class="text-body-base font-semibold">${esc(s)}</span>${s === subject ? icon('<path d="M20 6 9 17l-5-5"/>') : ''}</button>`).join('')}</div></div></div>`;
  const tk = cov.total <= 30 ? [0, 10, 20, 30] : [0, 10, 20, 30, 40];
  left = `<section class="card ev-card ev-ov" aria-label="Standards coverage"><div class="card-content">
   <div class="ev-row ev-spread">${measurePick}${subjPick}</div>
   <div class="ev-ov-big"><p><strong class="text-heading font-semibold">${cum[NOW_MONTH]}</strong> <span class="text-body-base">of ${cov.total}</span></p><div class="ev-stack ev-tight"><span class="text-body-base font-semibold">Standards assessed this year</span><span class="text-body-small text-muted-foreground">Cumulative count of standards with scored work</span></div></div>
   ${ovChart(cum, tk.at(-1), tk, v => String(v), true, sel, m => cum[m] + ' of ' + cov.total + ' standards assessed')}</div></section>`;
  right = `<section class="card ev-card ev-ov-month-card" aria-labelledby="ev-ov-m"><div class="card-content ev-stack">
   <div class="ev-row ev-spread"><h2 class="text-body-base font-semibold" id="ev-ov-m">${MONTHS[sel]}</h2>${nav}</div>
   <p class="ev-meta text-body-small text-muted-foreground"><span>${esc(subject)}</span><span>${esc(V.cls)}</span></p>
   <div class="ev-row ev-spread ev-sc-big"><p><strong class="text-heading font-semibold">${pct(done, cov.total)}</strong> <span class="text-body-base text-muted-foreground">covered</span></p><span class="text-body-small text-muted-foreground">${cov.total - done} not yet assessed</span></div>
   <div class="ev-progress" role="progressbar" aria-label="Standards assessed" aria-valuemin="0" aria-valuemax="${cov.total}" aria-valuenow="${done}"><svg class="graphic" viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true"><line class="ev-bar-track" x1="0" y1="4" x2="1000" y2="4" vector-effect="non-scaling-stroke"/>${done ? `<line class="ev-bar-fill" x1="0" y1="4" x2="${(done / cov.total * 1000).toFixed(1)}" y2="4" vector-effect="non-scaling-stroke"/>` : ''}</svg></div>
   <h3 class="text-body-base font-semibold ev-ov-sub">First assessed in ${MONTHS[sel]}</h3>
   ${fresh.length ? `<ul class="ev-ov-stds">${fresh.slice(0, 3).map(s => `<li><button type="button" class="ev-ov-std" data-ev="ov-stds:${esc(s.code)}"><span class="badge badge-theme-light">${esc(s.code)}</span><span class="text-body-base ev-grow">${esc(s.name)}</span>${icon(II.chev)}</button></li>`).join('')}</ul>${fresh.length > 3 ? `<p class="text-body-small text-muted-foreground">And ${fresh.length - 3} more</p>` : ''}` : '<p class="text-body-small text-muted-foreground">No standards were assessed for the first time this month.</p>'}
   <button type="button" class="btn btn-lg ev-ov-cta" data-ev="ov-stds:">View all standards${icon(I.arrow)}</button>
  </div></section>`;
 }
 return `<div class="ev-grid-main ev-ov-grid">${left}${right}</div>`;
}
function openStandards(code) {
 const subject = V.subject || 'Mathematics', cov = coverageOf(V.cls, subject), list = cov.stds.slice().sort((a, b) => (a.first ?? 99) - (b.first ?? 99) || a.code.localeCompare(b.code));
 const done = list.filter(s => s.first != null).length;
 const d = openSheet('Standards coverage', `<div class="ev-sheet-body"><div class="ev-stack ev-tight"><p class="ev-meta text-body-small text-muted-foreground"><span>${esc(V.cls)}</span><span>${esc(subject)}</span><span>2026</span></p><h3 class="text-heading font-semibold">${done} of ${cov.total} standards assessed</h3></div>
  <p class="text-body-small text-muted-foreground">A standard counts once it has scored work this year. Coverage says which standards have evidence, not how well learners did.</p>
  <ul class="ev-ov-stds ev-ov-stds-all">${list.map(s => `<li id="ev-std-${esc(s.code.replace(/\W/g, '-'))}" class="ev-ov-std${s.code === code ? ' is-on' : ''}"><span class="badge ${s.first != null ? 'badge-theme-light' : 'badge-outline'}">${esc(s.code)}</span><span class="text-body-base ev-grow">${esc(s.name)}</span><span class="text-body-small text-muted-foreground">${s.first != null ? 'First assessed ' + MONTHS[s.first].slice(0, 3) : 'Not yet assessed'}</span></li>`).join('')}</ul></div>
  <div class="ev-sheet-foot"><button type="button" class="ev-link text-body-small font-semibold" data-close>Back to overview</button></div>`);
 if (code) d.querySelector('.ev-ov-std.is-on')?.scrollIntoView({block: 'center'});
}

function eduSummary(admins, rows, st, form, cmp) {
 const admin = cmp.main[0] || admins[0];
 const ins = admin ? insights(admin).filter(i => !dismissed().includes(i.id)) : [];
 const rowsIns = ins.filter(i => i.kind === 'pattern' || i.kind === 'written'), lead = ins.find(i => i.kind === 'pattern');
 const left = itemCard(rows, st, form), right = scoringCard(rows, st, admin);
 const stripText = i => { const e = store.get(EDITS, {})[i.id]; return e ? learnerWords(e) : `Ask these ${plural(i.students.length, 'learner')} to ${frac(topicOf(i)[2])}.`; };
 const strip = lead ? `<section class="card ev-ai ev-ai-navy" aria-labelledby="ev-ai-title"><div class="card-content ev-ai-content">
  <span class="ev-ai-mark" aria-hidden="true">${icon(I.spark)}</span>
  <div class="ev-stack ev-tight ev-grow"><h2 class="text-body-base font-semibold ev-row" id="ev-ai-title">${esc(topicOf(lead)[1])}${seen().includes(lead.id) ? '' : '<span class="badge badge-success">New</span>'}</h2><p class="text-body-small text-muted-foreground">${esc(stripText(lead))}</p></div>
  <div class="ev-row ev-ai-actions">${link('Show me where', 'show:' + lead.id, '')}${btn('Review suggested group' + icon(I.arrow), 'group:' + lead.id, 'btn-ghost ev-btn-white')}</div></div></section>` : '';
 const pill = i => i.kind === 'limited' ? ['badge-theme-light', 'Fewer than 3 items'] : i.kind === 'enrich' ? ['badge-success', `${i.students.length} of ${st.scored} full marks`] : i.kind === 'written' ? ['badge-info', `${i.students.length} of ${st.scored} partial credit`] : [/also selected/.test(i.interpretation || '') ? 'badge-destructive' : 'badge-warning', `${i.students.length} of ${st.scored} chose ${form.qs[i.qi].options[i.oi].t.length > 6 ? letter(i.oi) : frac(form.qs[i.qi].options[i.oi].t)}`];
 const attnTitle = i => i.kind === 'pattern' ? topicOf(i)[0] : i.kind === 'limited' ? 'Limited evidence on ' + form.qs[i.qi].std : learnerWords(i.title);
 const attnSub = i => i.kind === 'pattern' ? `Item ${i.qi + 1}${/also selected/.test(i.interpretation || '') ? ', also seen in earlier work' : ''}` : i.kind === 'limited' ? 'Related items on one standard' : `Item ${i.qi + 1}`;
 const attnIcon = i => II[topicOf(i)[3]] || (i.kind === 'enrich' ? I.spark : II.layers);
 const insCard = `<section class="ev-attn" aria-labelledby="ev-ins-title"><div class="ev-row ev-spread"><h2 class="text-body-base font-semibold" id="ev-ins-title">Needs attention</h2>${ins.length > 4 ? link('View all ' + ins.length, 'tab:insights') : ''}</div>
  ${ins.length ? `<ul class="ev-attn-list">${ins.slice(0, 4).map((i, n) => `<li><button type="button" class="ev-attn-row" data-ev="show:${esc(i.id)}"><span class="ev-tile ev-tile-${n % 4}" aria-hidden="true">${icon(attnIcon(i))}</span><span class="ev-stack ev-tight ev-grow"><span class="text-body-base font-semibold">${esc(attnTitle(i))}</span><span class="text-body-small text-muted-foreground">${esc(attnSub(i))}</span></span><span class="badge ${pill(i)[0]}">${pill(i)[1]}</span>${icon(II.chev)}</button></li>`).join('')}</ul>`
   : `<p class="text-body-small text-muted-foreground">${st.scored ? 'Nothing stands out in the fully scored work.' : 'This list fills once there are fully scored responses to review.'}</p>`}</section>`;
 const fus = followUpsFor(admin);
 const create = lead ? link(icon(II.plus) + 'Create follow-up', 'group:' + lead.id, '') : `<a class="ev-link text-body-small font-semibold" href="CAP-T04-Setup.dc.html?create=scratch">${icon(II.plus)}Create follow-up</a>`;
 const track = f => { if (f.state === 'draft' || !f.learners) return '<span class="badge badge-secondary">Draft, not assigned</span>'; const sc = Math.round(100 * (f.scored || 0) / f.learners), su = Math.round(100 * (f.submitted || 0) / f.learners);
  return `<span class="ev-fp" role="img" aria-label="${f.scored || 0} of ${f.learners} scored, ${f.submitted || 0} of ${f.learners} submitted"><span class="ev-fp-flags" aria-hidden="true"><span class="ev-fp-flag ev-fp-flag-sc text-body-small font-semibold" style="--at:${sc}%">${f.scored || 0} scored</span><span class="ev-fp-flag ev-fp-flag-su text-body-small font-semibold" style="--at:${su}%">${f.submitted || 0} submitted</span></span><span class="ev-fp-track" aria-hidden="true"><span class="ev-fp-fill" style="--from:${sc}%;--to:${su}%"></span><span class="ev-fp-dot ev-fp-dot-sc" style="--at:${sc}%"></span><span class="ev-fp-dot ev-fp-dot-su" style="--at:${su}%"></span></span><span class="ev-fp-ends text-body-small text-muted-foreground" aria-hidden="true"><span>0%</span><span>100%</span></span></span>`; };
 const fuCard = `<section class="card ev-card ev-fu" aria-labelledby="ev-fu-title"><div class="card-content ev-stack">
  <div class="ev-row ev-spread"><h2 class="text-body-base font-semibold" id="ev-fu-title">Follow-up progress</h2>${create}</div>
  ${fus.length ? `<ul class="ev-legend-line ev-legend-sm" aria-label="Key"><li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-sc" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small text-muted-foreground">Scored</span></li><li><svg class="graphic ev-dot" viewBox="0 0 10 10" aria-hidden="true"><circle class="ev-seg ev-seg-done" cx="5" cy="5" r="2.5" stroke-width="5"/></svg><span class="text-body-small text-muted-foreground">Submitted</span></li></ul>
  <ul class="ev-fp-list">${fus.map((f, n) => `<li><a class="ev-fp-row" href="${f.href}"><span class="ev-tile ev-tile-plain" aria-hidden="true">${icon(n % 2 ? II.layers : II.ruler)}</span><span class="ev-stack ev-tight ev-grow"><span class="text-body-base font-semibold">${esc(f.title)}</span><span class="text-body-small text-muted-foreground">${plural(f.learners, 'learner')} in ${esc(V.cls)}</span></span>${track(f)}${icon(II.chev)}</a></li>`).join('')}</ul>`
   : '<p class="text-body-small text-muted-foreground">No follow-ups from this assessment yet.</p>'}</div></section>`;
 return `<div class="ev-grid-main">${left}${right}</div>${strip}<div class="ev-grid-pair">${insCard}${fuCard}</div>`;
}

/* ---------- slide-out panels ---------- */
let sheet;
function openSheet(title, inner) {
 if (!sheet) {
  sheet = document.createElement('dialog'); sheet.className = 'dialog sheet ev-sheet theme-assessments'; sheet.setAttribute('aria-labelledby', 'ev-sheet-title'); document.body.append(sheet);
  sheet.addEventListener('click', e => { const r = sheet.getBoundingClientRect(); if (e.target.closest('[data-close]') || (e.target === sheet && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) sheet.close(); });
 }
 sheet.onclick = null; sheet.onchange = null;
 sheet.innerHTML = term(`<div class="ev-sheet-head"><h2 class="text-body-base font-semibold" id="ev-sheet-title">${title}</h2><button type="button" class="btn btn-ghost btn-icon" aria-label="Close" data-close>${icon(II.x)}</button></div>${inner}`);
 if (!sheet.open) sheet.showModal();
 return sheet;
}
function openDetails() {
 const form = FORMS[V.form], admins = scopeAdmins(), cmp = comparable(admins), a = cmp.main[0] || admins[0] || {}, st = stats(rowsOf(cmp.main), form);
 const items = [['Assessment', form.title], ['Type', form.type], ['Class', V.cls], ['Grade', 'Grade ' + form.grade], ['Subject', form.subject], ['Date', form.date + (form.scheduled ? ' (scheduled)' : '')], ['Version', cmp.version + (cmp.other.length ? ' (other versions reported separately)' : '')], ['Tests and items', '1 test · ' + plural(form.qs.length, 'item')], ['Possible points', form.max], ['Learners represented', `${st.scored} of ${st.assigned} fully scored`], ['Educator', a.teacher || 'Not recorded'], ['Scoring rules', a.rules || 'Not recorded']];
 openSheet('Assessment details', `<div class="ev-sheet-body"><dl class="ev-dl-rows">${items.map(([k, v]) => `<div><dt class="text-body-small text-muted-foreground">${k}</dt><dd class="text-body-base">${esc(v)}</dd></div>`).join('')}</dl>
  <p class="text-body-small text-muted-foreground">Results describe this assessment, version and set of scoring rules only. Statistics use fully scored learners; missing or unscored work is never counted as zero.</p></div>`);
}

/* ---------- views ---------- */
let host, dialog;
function draw() {
 applyScores();
 const forms = formsForScope();
 if (!forms.some(f => f.id === V.form) && forms[0]) V.form = forms[0].id;
 const form = FORMS[V.form], admins = scopeAdmins(), cmp = comparable(admins), rows = rowsOf(cmp.main), st = stats(rows, form);
 const title = ROLE === 'educator' ? 'Results' : ROLE === 'district' ? 'District results' : 'School results';
 const classOpts = ROLE === 'educator' ? MY_CLASSES.map(c => [c, c]) : [['all', 'All classrooms'], ...[...new Set(ADMINS.filter(a => a.grade === V.grade && (V.school === 'all' || a.school === V.school)).map(a => a.cls))].sort().map(c => [c, c])];
 const sel = (label, key, opts, value) => `<div class="field"><label class="label" for="ev-${key}">${label}</label><select class="select" id="ev-${key}" data-filter="${key}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
 const filters = ROLE === 'educator'
  ? sel('Class', 'cls', classOpts, V.cls) + sel('Assessment', 'form', forms.map(f => [f.id, f.title + ', ' + f.date]), V.form)
  : (ROLE === 'district' ? sel('School', 'school', [['all', 'All schools'], ...SCHOOLS.map(s => [s.name, s.name])], V.school) : '') + sel('Grade', 'grade', [[6, 'Grade 6'], [7, 'Grade 7']], V.grade) + sel('Subject', 'subject', [['Mathematics', 'Mathematics']], 'Mathematics') + sel('Assessment', 'form', forms.map(f => [f.id, f.title + ', ' + f.date]), V.form) + (V.school !== 'all' || ROLE === 'school' ? sel('Classroom', 'cls', classOpts, V.cls) : '');
 let body = '';
 if (V.student >= 0 && ROLE === 'educator') body = workView(admins[0], form);
 else if (ROLE === 'educator' && V.overview && V.tab === 'summary') body = classOverview();
 else body = ({summary: ROLE === 'educator' ? eduSummary : summary, insights: insightsView, students: studentsView, responses: responsesView, items: questionsView, standards: standardsView, history: historyView, participation: participationView, results: resultsView, subgroups: subgroupsView, quality: qualityView}[V.tab] || summary)(admins, rows, st, form, cmp);
 if (ROLE === 'educator') { host.innerHTML = term(eduShell(admins, cmp, st, form, forms, body)); return; }
 host.innerHTML = term(`<div class="ev-actions ev-head"><h1 class="text-heading font-semibold">${title}</h1><span class="badge badge-secondary">Sample data</span>${ROLE === 'educator' ? '<a class="btn btn-ghost" href="CAP-T11-Classes.dc.html">My classes</a>' : ''}${btn(icon(I.download) + 'Export CSV', 'csv', 'btn-outline')}</div>
 <div class="ev-actions ev-filters" role="group" aria-label="Report filters">${filters}</div>
 ${contextCard(cmp.main.length ? cmp.main : admins, st)}
 <div class="tabs-list ev-tabs" role="group" aria-label="Report views">${TABS.map(([k, t]) => `<button type="button" class="tab" data-ev="tab:${k}" aria-pressed="${V.tab === k && V.student < 0}">${t}</button>`).join('')}</div>
 <div class="ev-body" id="ev-body">${body}</div>
 <p class="text-body-small text-muted-foreground ev-foot">${form.qs.length} questions provide limited evidence. Consider these results alongside other classroom work, particularly for grading or placement decisions.${ROLE === 'educator' ? '' : ' Results describe this assessment and version only.'}</p>`);
}
function emptyResults(st) {
 return `<div class="empty-state"><p class="empty-title">No fully scored responses yet</p><p class="text-body-small">${st.assigned} students assigned, ${st.started} started, ${st.submitted} submitted. Results appear once responses are scored. Work that is missing or not yet scored is never counted as zero.</p></div>`;
}
function summary(admins, rows, st, form, cmp) {
 const ins = ROLE === 'educator' && admins[0] ? insights(admins[0]).filter(i => !dismissed().includes(i.id)) : [];
 const obs = card(`<div class="ev-row ev-spread"><h2 class="text-body-base font-semibold">Observed results</h2>${ROLE === 'educator' ? btn('View students', 'tab:students', 'btn-outline btn-sm') : btn('By ' + (V.school === 'all' && ROLE === 'district' ? 'school' : 'classroom'), 'tab:results', 'btn-outline btn-sm')}</div>
  ${st.scored ? `<div class="ev-stats">${stat('Average points earned', one(st.avg) + ' of ' + form.max)}${stat('Percent of points earned', pct(sum(st.scores), st.scored * form.max))}${stat('Median', one(st.median) + ' of ' + form.max)}${stat('Range', st.min + ' to ' + st.max + ' points')}</div>${distribution(st, 'Raw-score distribution')}<p class="text-body-small text-muted-foreground">Based on ${plural(st.scored, 'fully scored student')}. ${st.submitted - st.scored ? plural(st.submitted - st.scored, 'submission') + ' awaiting scoring and ' : ''}${plural(st.assigned - st.submitted, 'student')} without a submission ${st.assigned - st.submitted === 1 ? 'is' : 'are'} not included.</p>` : emptyResults(st)}
  ${cmp.other.length ? note(`${[...new Set(cmp.other.map(a => a.school))].join(', ')} used ${cmp.other[0].version} with different questions, so ${cmp.other.length === 1 ? 'its' : 'their'} results are reported separately and not combined here.`) : ''}`, 'ev-main-card');
 const status = card(`<h2 class="text-body-base font-semibold">Scoring and completion</h2>
  <div class="ev-stats ev-stats-2">${stat('Submitted', `${st.submitted} of ${st.assigned}`, pct(st.submitted, st.assigned) + ' completion')}${stat('Fully scored', `${st.scored} of ${st.assigned}`)}</div>
  <div class="progress" role="progressbar" aria-label="Submitted" aria-valuenow="${Math.round(100 * st.submitted / (st.assigned || 1))}" aria-valuemin="0" aria-valuemax="100" style="--value:${pct(st.submitted, st.assigned)}"><div class="progress-indicator"></div></div>
  ${statusRow(st)}
  ${st.pending ? `<p class="text-body-small">${plural(st.pending, 'written response')} awaiting scoring.</p>${ROLE === 'educator' ? btn('Score responses', 'score-next', 'btn-sm') : ''}` : ''}
  ${st.unanswered ? `<p class="text-body-small text-muted-foreground">${plural(st.unanswered, 'unanswered question')} in submitted work earned no points and ${st.unanswered === 1 ? 'is' : 'are'} counted separately.</p>` : ''}`);
 const insightBlock = ROLE === 'educator' ? `<section class="ev-stack" aria-labelledby="ev-ins-title"><div class="ev-row ev-spread"><h2 class="text-body-base font-semibold" id="ev-ins-title">Learning insights</h2>${ins.length > 2 ? btn('View all ' + ins.length, 'tab:insights', 'btn-ghost btn-sm') : ''}</div>${ins.length ? `<div class="ev-grid-2">${ins.slice(0, 2).map(insightCard).join('')}</div>` : `<p class="text-body-small text-muted-foreground">Insights appear when there are fully scored responses to review.</p>`}</section>` : observations(rows, form);
 const stds = standardStats(rows, form);
 return `<div class="ev-grid-main">${obs}${status}</div>${insightBlock}
 <section class="ev-stack" aria-labelledby="ev-std-mini"><div class="ev-row ev-spread"><h2 class="text-body-base font-semibold" id="ev-std-mini">Evidence by standard</h2>${btn('Open', 'tab:standards', 'btn-ghost btn-sm')}</div>
 ${tableHtml(['Standard', {label:'Points earned', num:1}, {label:'Questions scored', num:1}, {label:'Students represented', num:1}, ''], stds.map(s => [`<span class="font-semibold">${s.code}</span> ${esc(s.label)}`, `${s.earned} of ${s.possible}`, s.questions, `${s.students} of ${s.assigned}`, btn('View supporting responses', 'std:' + s.code, 'btn-ghost btn-sm')]), {label: 'Evidence by standard'})}</section>`;
}
function observations(rows, form) {
 const top = form.qs.map((q, qi) => ({q, qi, qs: questionStats(rows, form, qi)})).filter(x => x.q.kind === 'mc' && x.qs.n).map(x => {
  const wrong = x.qs.options.map((l, i) => ({i, n: l.length})).filter(o => o.i !== x.q.key).sort((a, b) => b.n - a.n)[0];
  return {...x, wrong};
 }).sort((a, b) => b.wrong.n / b.qs.n - a.wrong.n / a.qs.n).slice(0, 2);
 return `<section class="ev-stack" aria-labelledby="ev-obs-title"><div class="ev-row"><h2 class="text-body-base font-semibold" id="ev-obs-title">Observations</h2>${aiBadge}</div><div class="ev-grid-2">${top.map(x => card(`<p class="text-body-base">${x.wrong.n} of ${x.qs.n} scored students selected ${letter(x.wrong.i)} (${esc(x.q.options[x.wrong.i].t)}) for Question ${x.qi + 1}.</p><p class="text-body-small text-muted-foreground">${esc(x.q.prompt)}</p>${btn('Show me where', 'q:' + x.qi + ':' + x.wrong.i, 'btn-outline btn-sm')}`)).join('')}</div><p class="text-body-small text-muted-foreground">Observations describe responses only. They do not explain why students answered as they did.</p></section>`;
}
const DISMISS = 'capEvDismissedV1', EDITS = 'capEvEditsV1';
const dismissed = () => store.get(DISMISS, []);
function insightCard(i) {
 const edits = store.get(EDITS, {}), action = edits[i.id] || i.action, off = dismissed().includes(i.id);
 return `<article class="card ev-insight" data-insight="${esc(i.id)}"><div class="card-content ev-stack">
  <div class="ev-row ev-spread"><h3 class="text-body-base font-semibold">${esc(i.title)}</h3>${aiBadge}</div>
  ${i.question ? `<p class="text-body-base">${esc(i.question)}</p>` : ''}
  <div class="ev-part"><p class="text-body-small text-muted-foreground">Observed evidence</p><p class="text-body-small">${esc(i.observed)}</p></div>
  ${i.interpretation ? `<div class="ev-part"><p class="text-body-small text-muted-foreground">Possible interpretation</p><p class="text-body-small">${esc(i.interpretation)}</p></div>` : ''}
  <div class="ev-part"><p class="text-body-small text-muted-foreground">Suggested action</p><p class="text-body-small" data-action-text>${esc(action)}</p></div>
  <p class="text-body-small text-muted-foreground">Evidence: ${esc(i.evidence)}${i.students.length ? ', ' + plural(i.students.length, 'student') : ''}</p>
  <div class="ev-row">${btn('Show me where', 'show:' + i.id, 'btn-outline btn-sm')}${i.students.length ? btn(icon(I.users) + (i.kind === 'enrich' ? 'Review enrichment group' : 'Review suggested group'), 'group:' + i.id, 'btn-outline btn-sm') : ''}${btn(icon(I.pen) + 'Edit', 'edit:' + i.id, 'btn-ghost btn-sm')}${off ? btn('Restore', 'restore:' + i.id, 'btn-ghost btn-sm') : btn('Dismiss', 'dismiss:' + i.id, 'btn-ghost btn-sm')}</div>
 </div></article>`;
}
function insightsView(admins, rows, st) {
 const a = admins[0]; if (!a) return '';
 const all = insights(a), off = dismissed(), live = all.filter(i => !off.includes(i.id)), gone = all.filter(i => off.includes(i.id));
 if (!st.scored) return emptyResults(st);
 return `<div class="ev-stack">${note('AI suggestions are drafts for you to review. Each one links to the responses behind it. They do not establish the cause of an error, a student’s ability or mastery, and nothing is assigned until you confirm it.')}
  ${st.pending ? `<div class="alert alert-warning" role="status">${icon(I.info)}<p class="alert-description">${plural(st.pending, 'written response')} awaiting scoring. Scoring them adds evidence to these insights. ${btn('Score responses', 'score-next', 'btn-sm')}</p></div>` : ''}
  <div class="ev-grid-2">${live.map(insightCard).join('')}</div>
  ${gone.length ? `<details class="collapsible"><summary class="collapsible-trigger">${plural(gone.length, 'dismissed suggestion')}</summary><div class="ev-grid-2">${gone.map(insightCard).join('')}</div></details>` : ''}</div>`;
}
function sortRows(list, get) {
 return list.slice().sort((a, b) => { const x = get(a, V.sort), y = get(b, V.sort); if (x == null) return 1; if (y == null) return -1; return V.dir * (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'en', {numeric: true})); });
}
const studentValue = (s, k) => k === 'name' ? s.name.split(' ').reverse().join(' ') : k === 'status' ? ['sc','aw','ip','ns'].indexOf(s.status) : k === 'points' ? (s.status === 'sc' ? total(s) : null) : k === 'time' ? s.time : k === 'unanswered' ? (s.status === 'sc' || s.status === 'aw' ? s.resp.filter(r => r.state === 'unanswered').length : null) : k.startsWith('q') ? cellOrder(s.resp[+k.slice(1)]) : null;
const cellOrder = r => ['scored','pending','unanswered','unattempted'].indexOf(r.state) * 10 - (r.score || 0);
function studentsView(admins, rows, st, form) {
 let list = sortRows(rows, studentValue);
 if (V.pts) list = list.filter(s => s.status === 'sc' && total(s) >= V.pts[0] && total(s) <= V.pts[1]);
 const range = V.pts ? (V.pts[0] === V.pts[1] ? V.pts[0] : V.pts[0] + '–' + V.pts[1]) : '';
 return `<div class="ev-stack">${V.pts ? `<div class="ev-row ev-spread"><p class="text-body-small font-semibold">${plural(list.length, 'fully scored learner')} earned ${range} ${range === 1 ? 'point' : 'points'}</p>${btn('Show all learners', 'pts', 'btn-ghost btn-sm')}</div>` : ''}<p class="text-body-small text-muted-foreground">Sort to find students’ work. The order describes this assessment only and is not a ranking of ability.</p>
 ${tableHtml([{label:'Student', sort:'name'}, {label:'Status', sort:'status'}, {label:'Points earned', sort:'points', num:1}, {label:'Percent of points earned', num:1}, {label:'Time taken', sort:'time', num:1}, {label:'Unanswered', sort:'unanswered', num:1}, {label:'Awaiting scoring', num:1}],
  list.map(s => { const sub = s.status === 'sc' || s.status === 'aw', p = s.resp.filter(r => r.state === 'pending').length; return [btn(esc(s.name), 'student:' + s.idx, 'btn-ghost btn-sm'), `<span class="badge ${STATUS_BADGE[s.status]}">${STATUS[s.status]}</span>`, s.status === 'sc' ? `${total(s)} of ${form.max}` : 'Not scored', s.status === 'sc' ? pct(total(s), form.max) : 'Not scored', sub ? s.time + ' min' : 'None', sub ? s.resp.filter(r => r.state === 'unanswered').length : 'None', p ? btn(plural(p, 'response'), 'student:' + s.idx, 'btn-ghost btn-sm') : 'None']; }), {label: 'Student results'})}</div>`;
}
const CELL = {correct:['badge-success','Correct'], incorrect:['badge-destructive','Incorrect'], partial:['badge-warning','Partial credit'], unanswered:['badge-outline','Unanswered'], unattempted:['badge-secondary','Not attempted'], pending:['badge-info','Awaiting scoring']};
function cellState(r, q) { return r.state !== 'scored' ? r.state : r.score === q.pts ? 'correct' : r.score > 0 ? 'partial' : 'incorrect'; }
function cellLabel(r, q) { const s = cellState(r, q); if (q.kind === 'mc' && r.opt != null && r.state === 'scored') return letter(r.opt) + ' ' + q.options[r.opt].t; if (q.kind === 'written' && r.state === 'scored') return r.score + ' of ' + q.pts; return CELL[s][1]; }
function legend() { return `<ul class="ev-legend" aria-label="Response states">${Object.entries(CELL).map(([k, [b, t]]) => `<li><span class="badge ${b}">${t}</span></li>`).join('')}</ul><p class="text-body-small text-muted-foreground">Colours show the state of each response, not a judgement about the student. Multiple-choice cells show the option chosen.</p>`; }
function responsesView(admins, rows, st, form) {
 const list = sortRows(rows, studentValue);
 return `<div class="ev-stack">${legend()}${tableHtml([{label:'Student', sort:'name'}, {label:'Status', sort:'status'}, ...form.qs.map((q, i) => ({label: `Q${i + 1} (${q.pts} ${q.pts === 1 ? 'pt' : 'pts'})`, sort: 'q' + i})), {label:'Points earned', sort:'points', num:1}],
  list.map(s => [btn(esc(s.name), 'student:' + s.idx, 'btn-ghost btn-sm'), STATUS[s.status], ...form.qs.map((q, i) => { const r = s.resp[i], k = cellState(r, q); return `<button type="button" class="btn btn-ghost btn-sm ev-cell" data-ev="work:${s.idx}:${i}" aria-label="${esc(s.name)}, question ${i + 1}: ${esc(CELL[k][1])}${r.opt != null && r.state === 'scored' && q.kind === 'mc' ? ', chose ' + letter(r.opt) : ''}"><span class="badge ${CELL[k][0]}">${esc(cellLabel(r, q))}</span></button>`; }), s.status === 'sc' ? `${total(s)} of ${form.max}` : 'Not scored']), {cls: 'ev-matrix', label: 'Response matrix: students by questions'})}</div>`;
}
function questionsView(admins, rows, st, form) {
 const qi = Math.min(V.q, form.qs.length - 1), qs = questionStats(rows, form, qi), q = qs.q, names = ROLE !== 'district';
 const pick = `<div class="tabs-list ev-qpick" role="group" aria-label="Questions">${form.qs.map((x, i) => `<button type="button" class="tab" data-ev="q:${i}" aria-pressed="${i === qi}">Question ${i + 1}</button>`).join('')}</div>`;
 const stdFilter = V.std ? `<div class="chip-list" role="list" aria-label="Filter"><span class="chip" role="listitem">${V.std}: Questions ${form.qs.map((x, i) => x.std === V.std ? i + 1 : 0).filter(Boolean).join(' and ')}<button class="chip-remove" type="button" data-ev="std:" aria-label="Clear standard filter">${icon('<path d="M18 6 6 18M6 6l12 12"/>')}</button></span></div>` : '';
 const share = n => pct(n, qs.n);
 const optionRows = q.kind === 'mc'
  ? q.options.map((op, i) => { const list = qs.options[i]; return `<div class="ev-opt${V.opt === i ? ' is-focus' : ''}" id="ev-opt-${i}"><div class="ev-row ev-spread"><span class="text-body-small font-semibold">${letter(i)} ${esc(op.t)}</span><span class="ev-row">${i === q.key ? '<span class="badge badge-success">Correct answer</span>' : ''}<span class="text-body-small">${list.length} (${share(list.length)})</span></span></div><div class="progress" role="progressbar" aria-label="${letter(i)} selected by ${list.length}" aria-valuenow="${Math.round(100 * list.length / (qs.n || 1))}" aria-valuemin="0" aria-valuemax="100" style="--value:${share(list.length)}"><div class="progress-indicator"></div></div>${names && list.length ? `<details class="collapsible"${V.opt === i ? ' open' : ''}><summary class="collapsible-trigger">Students who selected ${letter(i)}</summary><div class="ev-row">${list.map(s => btn(esc(s.name), 'work:' + s.idx + ':' + qi, 'btn-ghost btn-sm')).join('')}</div></details>` : ''}${op.why && i !== q.key ? `<p class="text-body-small text-muted-foreground">Possible reason, from the answer design: ${esc(op.why)}</p>` : ''}</div>`; }).join('')
  : q.rubric.map((r, v) => { const list = qs.options[v]; return `<div class="ev-opt" id="ev-opt-${v}"><div class="ev-row ev-spread"><span class="text-body-small font-semibold">${v} of ${q.pts} points</span><span class="text-body-small">${list.length} (${share(list.length)})</span></div><p class="text-body-small">${esc(r)}</p><div class="progress" role="progressbar" aria-label="${v} points: ${list.length}" aria-valuenow="${Math.round(100 * list.length / (qs.n || 1))}" aria-valuemin="0" aria-valuemax="100" style="--value:${share(list.length)}"><div class="progress-indicator"></div></div>${names && list.length ? `<details class="collapsible"><summary class="collapsible-trigger">Student work at this level</summary><div class="ev-stack">${list.slice(0, 6).map(s => `<blockquote class="text-body-small">“${esc(s.resp[qi].text)}” ${btn(esc(s.name), 'work:' + s.idx + ':' + qi, 'btn-ghost btn-sm')}</blockquote>`).join('')}</div></details>` : ''}</div>`; }).join('');
 return `<div class="ev-stack">${stdFilter}${pick}
 <div class="ev-grid-main">${card(`<p class="text-body-small text-muted-foreground">Question ${qi + 1}, ${q.kind === 'mc' ? 'multiple choice' : 'written response'}</p><h2 class="text-body-base font-semibold">${esc(q.prompt)}</h2>
  <dl class="ev-dl"><div><dt class="text-body-small text-muted-foreground">Standard</dt><dd class="text-body-small">${q.std} ${esc(STANDARDS[q.std])}</dd></div><div><dt class="text-body-small text-muted-foreground">DOK</dt><dd class="text-body-small">${q.dok}</dd></div><div><dt class="text-body-small text-muted-foreground">Possible points</dt><dd class="text-body-small">${q.pts}</dd></div><div><dt class="text-body-small text-muted-foreground">${q.kind === 'mc' ? 'Correct answer' : 'Scoring criteria'}</dt><dd class="text-body-small">${q.kind === 'mc' ? letter(q.key) + ' ' + esc(q.options[q.key].t) : '0 to 2 points, see below'}</dd></div></dl>
  ${q.shared ? note(q.shared) : ''}
  <div class="ev-stack">${optionRows}</div>`)}
 ${card(`<h2 class="text-body-base font-semibold">Responses</h2><div class="ev-stats ev-stats-2">${stat('Full credit', `${qs.full} of ${qs.n}`, share(qs.full))}${q.pts > 1 ? stat('Partial credit', `${qs.partial} of ${qs.n}`, share(qs.partial)) : ''}${stat(q.pts > 1 ? 'No credit' : 'Incorrect', `${qs.none} of ${qs.n}`, share(qs.none))}${stat('Unanswered', `${qs.unanswered} of ${qs.n}`, share(qs.unanswered))}</div>
  <p class="text-body-small text-muted-foreground">Fully scored students only.${qs.pending ? ' ' + plural(qs.pending, 'response') + ' awaiting scoring.' : ''} Response counts describe this question; they do not classify it as easy or hard.</p>`)}</div></div>`;
}
function standardsView(admins, rows, st, form) {
 const stds = standardStats(rows, form);
 return `<div class="ev-stack">${note('One scored question supports a statement about that response. A count of questions alone does not establish mastery. Consider how well each question aligns, its complexity, and whether questions share a prompt.')}
 ${tableHtml(['Standard', {label:'Points earned', num:1}, {label:'Questions scored', num:1}, {label:'DOK', num:1}, {label:'Students represented', num:1}, {label:'Awaiting scoring', num:1}, {label:'Unanswered', num:1}, ''],
  stds.map(s => [`<span class="font-semibold">${s.code}</span> ${esc(s.label)}${s.shared ? '<br><span class="text-body-small text-muted-foreground">Includes questions that share a prompt</span>' : ''}`, `${s.earned} of ${s.possible}`, s.questions, s.dok, `${s.students} of ${s.assigned}`, s.pending, s.unanswered, btn('View supporting responses', 'std:' + s.code, 'btn-ghost btn-sm')]), {label: 'Evidence by standard'})}
 <p class="text-body-small text-muted-foreground">Standards are listed by code. Evidence is from ${esc(form.title)}, ${comparable(admins).version}, only.</p></div>`;
}
function historyView(admins, rows, st, form) {
 const list = ROLE === 'educator' ? adminsFor(MY_SCHOOL, V.cls).filter(a => !a.form.scheduled).reverse()
  : [...new Set(ADMINS.filter(a => a.grade === V.grade && (V.school === 'all' || a.school === V.school) && !a.form.scheduled).map(a => a.form.id))].map(id => FORMS[id]).sort((a, b) => a.iso.localeCompare(b.iso)).map(f => ({form: f, students: rowsOf(comparable(ADMINS.filter(a => a.form === f && (V.school === 'all' || a.school === V.school) && (V.cls === 'all' || a.cls === V.cls))).main), version: comparable(ADMINS.filter(a => a.form === f && (V.school === 'all' || a.school === V.school))).version}));
 const cols = list.map(a => { const s = stats(a.students, a.form); return card(`<p class="text-body-small text-muted-foreground">${a.form.date}</p><h3 class="text-body-base font-semibold">${esc(a.form.title)}</h3><div class="ev-row"><span class="badge badge-secondary">${a.form.type}</span><span class="badge badge-outline">${a.version}</span></div>
  <dl class="ev-dl ev-dl-1"><div><dt class="text-body-small text-muted-foreground">Distinct questions scored</dt><dd class="text-body-small">${a.form.qs.length}</dd></div><div><dt class="text-body-small text-muted-foreground">Possible points</dt><dd class="text-body-small">${a.form.max}</dd></div><div><dt class="text-body-small text-muted-foreground">Standards addressed</dt><dd class="text-body-small">${a.form.stds.join(', ')}</dd></div><div><dt class="text-body-small text-muted-foreground">Scored of assigned</dt><dd class="text-body-small">${s.scored} of ${s.assigned}</dd></div><div><dt class="text-body-small text-muted-foreground">Average points earned</dt><dd class="text-body-small">${s.scored ? one(s.avg) + ' of ' + a.form.max : 'Not scored'}</dd></div><div><dt class="text-body-small text-muted-foreground">Percent of points earned</dt><dd class="text-body-small">${s.scored ? pct(sum(s.scores), s.scored * a.form.max) : 'Not scored'}</dd></div><div><dt class="text-body-small text-muted-foreground">Median</dt><dd class="text-body-small">${s.scored ? one(s.median) + ' of ' + a.form.max : 'Not scored'}</dd></div></dl>
  ${btn('View responses', 'open:' + a.form.id, 'btn-outline btn-sm')}`, 'ev-history-col'); }).join('');
 const rec = ROLE === 'educator' ? recurringTable() : '';
 return `<div class="ev-history"><div class="ev-history-cols" style="--cols:${list.length}">${cols}</div>
 <aside class="card ev-history-note" aria-label="How to read Assessment History"><div class="card-content ev-stack"><h2 class="text-body-base font-semibold">How to read this</h2><p class="text-body-small">Each column is a separate assessment with its own questions, points and standards. Results are shown side by side, not combined or subtracted.</p><p class="text-body-small">Different results across assessments do not measure learning growth, even when the same version is given again. Use them to look for recurring response patterns and to plan what to check next.</p></div></aside></div>${rec}`;
}
function recurringTable() {
 const mine = adminsFor(MY_SCHOOL, V.cls).filter(a => !a.form.scheduled), tags = {};
 mine.forEach(a => a.students.forEach(s => { if (s.status !== 'sc') return; a.form.qs.forEach((q, qi) => { const op = q.options?.[s.resp[qi].opt]; if (op && op.tag && s.resp[qi].opt !== q.key) { const t = tags[op.tag] = tags[op.tag] || {why: op.why, by: {}, where: new Set()}; (t.by[s.name] = t.by[s.name] || new Set()).add(a.form.title); t.where.add(a.form.title + ', question ' + (qi + 1)); } }); }));
 const rows = Object.entries(tags).map(([tag, t]) => ({tag, why: t.why, where: [...t.where], names: Object.entries(t.by).filter(([, f]) => f.size > 1).map(([n]) => n)})).filter(r => r.names.length >= 2).sort((a, b) => a.tag.localeCompare(b.tag));
 if (!rows.length) return '';
 return `<section class="ev-stack" aria-labelledby="ev-rec-title"><h2 class="text-body-base font-semibold" id="ev-rec-title">Recurring response patterns</h2><p class="text-body-small text-muted-foreground">Students who chose a similar incorrect option in more than one assessment. Review their responses before drawing conclusions.</p>
 ${tableHtml(['Pattern in the answer options', 'Where it appeared', {label:'Students', num:1}, ''], rows.map(r => [esc(r.why.replace(/^Some students may be /, 'May be ')), esc(r.where.join('; ')), r.names.length, `<details class="collapsible"><summary class="collapsible-trigger">Review students</summary><p class="text-body-small">${esc(r.names.join(', '))}</p></details>`]), {label: 'Recurring response patterns'})}</section>`;
}
function workView(admin, form) {
 const s = admin.students[V.student]; if (!s) { V.student = -1; return ''; }
 const hist = adminsFor(MY_SCHOOL, V.cls).filter(a => !a.form.scheduled).reverse().map(a => { const x = a.students.find(k => k.name === s.name); return [esc(a.form.title), a.form.date, x && x.status === 'sc' ? `${total(x)} of ${a.form.max}` : STATUS[x ? x.status : 'ns']]; });
 return `<div class="ev-stack">${btn(icon(I.back) + 'Back to students', 'back', 'btn-ghost btn-sm')}
 <div class="ev-row"><h2 class="text-heading font-semibold">${esc(s.name)}</h2><span class="badge ${STATUS_BADGE[s.status]}">${STATUS[s.status]}</span></div>
 <div class="ev-stats">${stat('Points earned', s.status === 'sc' ? `${total(s)} of ${form.max}` : 'Not scored')}${stat('Percent of points earned', s.status === 'sc' ? pct(total(s), form.max) : 'Not scored')}${stat('Time taken', s.time ? s.time + ' min' : 'None')}${stat('Unanswered', s.resp.filter(r => r.state === 'unanswered').length)}</div>
 ${form.qs.map((q, i) => { const r = s.resp[i], k = cellState(r, q); return `<section class="card" id="ev-work-${i}"><div class="card-content ev-stack"><div class="ev-row ev-spread"><h3 class="text-body-base font-semibold">Question ${i + 1}</h3><span class="badge ${CELL[k][0]}">${CELL[k][1]}</span></div><p class="text-body-base">${esc(q.prompt)}</p>
  ${q.kind === 'mc' ? `<p class="text-body-small">Response: ${r.opt != null && r.state === 'scored' ? letter(r.opt) + ' ' + esc(q.options[r.opt].t) : CELL[k][1]}</p><p class="text-body-small text-muted-foreground">Correct answer: ${letter(q.key)} ${esc(q.options[q.key].t)}</p>` : `<blockquote class="text-body-small">${r.text ? '“' + esc(r.text) + '”' : CELL[k][1]}</blockquote><ul class="ev-rubric text-body-small">${q.rubric.map((x, v) => `<li>${v} points: ${esc(x.replace(/^[^:]+: /, ''))}</li>`).join('')}</ul>`}
  ${r.state === 'scored' ? `<p class="text-body-small">${r.score} of ${q.pts} ${q.pts === 1 ? 'point' : 'points'}</p>` : ''}
  ${r.state === 'pending' ? `<div class="ev-row" role="group" aria-label="Score question ${i + 1}">${[0, 1, 2].map(v => btn('Award ' + v, 'award:' + s.idx + ':' + i + ':' + v, 'btn-outline btn-sm')).join('')}</div>` : ''}</div></section>`; }).join('')}
 <section class="ev-stack" aria-labelledby="ev-stu-hist"><h3 class="text-body-base font-semibold" id="ev-stu-hist">Assessment history for ${esc(s.name)}</h3>${tableHtml(['Assessment', 'Date', {label:'Points earned', num:1}], hist)}<p class="text-body-small text-muted-foreground">Different assessments are listed side by side and not compared as growth.</p></section></div>`;
}

/* ---------- administrator views ---------- */
function groupsOf(admins) { return ROLE === 'district' && V.school === 'all' ? SCHOOLS.map(s => [s.name, admins.filter(a => a.school === s.name)]) : [...new Set(admins.map(a => a.cls))].sort().map(c => [c, admins.filter(a => a.cls === c)]); }
function participationView(admins, rows, st, form) {
 const scope = ADMINS.filter(a => (V.school === 'all' || a.school === V.school) && a.form.id === V.form);
 const by = groupsOf(scope).map(([name, list]) => { const s = stats(rowsOf(list), form); return [esc(name) + (ROLE === 'school' && list[0] ? `<br><span class="text-body-small text-muted-foreground">${esc(list[0].teacher)}</span>` : ''), s.assigned, s.started, s.submitted, s.scored, pct(s.submitted, s.assigned)]; });
 const grades = [6, 7].map(g => { const list = ADMINS.filter(a => a.grade === g && (V.school === 'all' || a.school === V.school)); const s = rowsOf(list); return ['Grade ' + g, s.length, s.filter(x => x.status !== 'ns').length, s.filter(x => x.status === 'sc' || x.status === 'aw').length, s.filter(x => x.status === 'sc').length, pct(s.filter(x => x.status === 'sc' || x.status === 'aw').length, s.length)]; });
 const months = [['Sep', 3, 0], ['Oct', 5, 0], ['Nov', 6, 1], ['Dec', 4, 2]].map(([m, f, i]) => { const k = V.school === 'all' ? 3 : 1; return [m, f * k * (ROLE === 'district' ? 4 : 2), i * k * (ROLE === 'district' ? 4 : 2)]; });
 const peak = Math.max(...months.map(m => m[1] + m[2]));
 const head = ['', {label:'Assigned', num:1}, {label:'Started', num:1}, {label:'Submitted', num:1}, {label:'Fully scored', num:1}, {label:'Completion', num:1}];
 return `<div class="ev-stack"><p class="text-body-small text-muted-foreground">Listed alphabetically. Completion is submitted students out of assigned students.</p>
 <h2 class="text-body-base font-semibold">${esc(form.title)} by ${ROLE === 'district' && V.school === 'all' ? 'school' : 'classroom'}</h2>${tableHtml([ROLE === 'district' && V.school === 'all' ? 'School' : 'Classroom', ...head.slice(1)], by, {label: 'Participation by group'})}
 <h2 class="text-body-base font-semibold">All assessments by grade</h2>${tableHtml(['Grade', ...head.slice(1)], grades, {label: 'Participation by grade'})}
 ${card(`<h2 class="text-body-base font-semibold">Assessments administered by month</h2><figure class="ev-dist" role="img" aria-label="${esc(months.map(m => `${m[0]}: ${m[1]} formative, ${m[2]} interim`).join('; '))}"><div class="ev-dist-cols">${months.map(([m, f, i]) => `<div class="ev-dist-col"><span class="text-body-small">${f + i}</span><svg class="graphic ev-dist-bar" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="${100 - (f + i) / peak * 100}" width="32" height="${f / peak * 100}" fill="var(--chart-1)"/><rect x="4" y="${100 - i / peak * 100}" width="32" height="${i / peak * 100}" fill="var(--chart-3)"/></svg><span class="text-body-small text-muted-foreground">${m}</span></div>`).join('')}</div><ul class="chart-legend"><li><span class="chart-swatch" style="--swatch: var(--chart-1)"></span>Formative</li><li><span class="chart-swatch" style="--swatch: var(--chart-3)"></span>Interim</li></ul></figure><p class="text-body-small text-muted-foreground">Counts of administrations, Fall 2026 term. Usage only, not results.</p>`)}</div>`;
}
function resultsView(admins, rows, st, form, cmp) {
 const groups = groupsOf(admins).filter(([, l]) => l.length);
 const line = (name, list) => { const s = stats(rowsOf(list), form), v = list[0] ? list[0].version : ''; return [esc(name) + (v !== cmp.version ? ` <span class="badge badge-outline">${v}</span>` : ''), `${s.scored} of ${s.assigned}`, s.scored ? one(s.avg) + ' of ' + form.max : 'Not scored', s.scored ? one(s.median) : 'Not scored', s.scored ? s.min + ' to ' + s.max : 'Not scored', s.scored ? pct(sum(s.scores), s.scored * form.max) : 'Not scored', btn('View', ROLE === 'district' && V.school === 'all' ? 'school:' + name : 'cls:' + name, 'btn-ghost btn-sm')]; };
 const authorised = ROLE === 'school' && V.cls !== 'all';
 return `<div class="ev-stack"><p class="text-body-small text-muted-foreground">Listed alphabetically, not by results. Each row describes ${esc(form.title)} only.</p>
 ${tableHtml([ROLE === 'district' && V.school === 'all' ? 'School' : 'Classroom', {label:'Scored of assigned', num:1}, {label:'Average points', num:1}, {label:'Median', num:1}, {label:'Range', num:1}, {label:'Percent of points earned', num:1}, ''], groups.map(([n, l]) => line(n, l)), {label: 'Observed results by group'})}
 ${cmp.main.length > 1 ? `<p class="text-body-small">Combined result for ${cmp.version} (${plural(new Set(cmp.main.map(a => a.cls + a.school)).size, 'classroom')}): ${st.scored ? one(st.avg) + ' of ' + form.max + ' average points, median ' + one(st.median) : 'not yet scored'}. Only administrations with the same version and scoring rules are combined.</p>` : ''}
 ${authorised ? `<section class="ev-stack" aria-labelledby="ev-auth"><div class="ev-row"><h2 class="text-body-base font-semibold" id="ev-auth">Individual student results</h2><span class="badge badge-outline">${icon(I.lock)}Authorised view</span></div>${tableHtml(['Student', 'Status', {label:'Points earned', num:1}], rows.slice().sort((a, b) => a.name.localeCompare(b.name)).map(s => [esc(s.name), STATUS[s.status], s.status === 'sc' ? total(s) + ' of ' + form.max : 'Not scored']), {label: 'Individual student results'})}<p class="text-body-small text-muted-foreground">Shown to staff authorised for this classroom. Reports for wider audiences use group results only.</p></section>` : ''}</div>`;
}
const DIMS = {el: ['English learner status', s => s.el ? 'English learners' : 'Not English learners'], iep: ['Special education status', s => s.iep ? 'Students with an IEP' : 'Students without an IEP']};
function subgroupsView(admins, rows, st, form) {
 const [label, of] = DIMS[V.dim], cats = [...new Set(rows.map(of))].sort();
 const data = cats.map(c => ({c, s: stats(rows.filter(r => of(r) === c), form)}));
 const small = data.filter(d => d.s.scored < V.threshold);
 /* Complementary suppression: if one group is hidden, hide the next smallest too, so the total cannot reveal it. */
 const hide = new Set(small.map(d => d.c));
 if (hide.size && hide.size < data.length) hide.add(data.filter(d => !hide.has(d.c)).sort((a, b) => a.s.scored - b.s.scored)[0].c);
 return `<div class="ev-stack">${note(`Simulated privacy rule for this prototype: groups with fewer than ${V.threshold} fully scored students are hidden, and a second group is hidden when needed so totals cannot reveal them. This is not Cognia policy or a legal standard. In production, approved rules must be applied on the server after every filter change, including charts, exports and AI summaries.`, 'warning')}
 <div class="ev-actions ev-filters"><div class="field"><label class="label" for="ev-dim">Subgroup</label><select class="select" id="ev-dim" data-filter="dim">${Object.entries(DIMS).map(([k, [t]]) => `<option value="${k}"${k === V.dim ? ' selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label class="label" for="ev-thr">Simulated minimum group size</label><select class="select" id="ev-thr" data-filter="threshold">${[5, 10, 15].map(n => `<option value="${n}"${n === V.threshold ? ' selected' : ''}>${n} students</option>`).join('')}</select></div></div>
 ${tableHtml([label, {label:'Students represented', num:1}, {label:'Average points', num:1}, {label:'Median', num:1}, {label:'Percent of points earned', num:1}], data.map(d => hide.has(d.c) ? [esc(d.c), 'Hidden', `<span class="text-muted-foreground">Fewer than ${V.threshold} students, or hidden to protect a smaller group</span>`, '', ''] : [esc(d.c), d.s.scored, one(d.s.avg) + ' of ' + form.max, one(d.s.median), pct(sum(d.s.scores), d.s.scored * form.max)]), {label: 'Subgroup results'})}
 <p class="text-body-small text-muted-foreground">${hide.size ? 'The all-students total is not shown beside hidden groups, so hidden values cannot be found by subtraction.' : `All students: ${st.scored} fully scored.`}</p></div>`;
}
function qualityView(admins, rows, st, form, cmp) {
 const versions = [...new Set(admins.map(a => a.version))].map(v => `${v} (${plural(admins.filter(a => a.version === v).length, 'classroom')})`).join(', ');
 const items = [['Not started', `${st.ns} students`], ['In progress', `${st.ip} students`], ['Awaiting scoring', `${st.aw} students, ${plural(st.pending, 'written response')}`], ['Unanswered questions in submitted work', st.unanswered], ['Versions in use', versions], ['Scoring rules', [...new Set(admins.map(a => a.rules))].join(', ')], ['Administration date', form.date], ['Excluded from combined results', cmp.other.length ? plural(cmp.other.length, 'classroom') + ' using ' + cmp.other[0].version : 'None']];
 return `<div class="ev-stack">${tableHtml(['Check', {label:'Detail', num:1}], items.map(([a, b]) => [a, esc(b)]), {label: 'Data quality'})}
 <p class="text-body-small text-muted-foreground">Technical reliability statistics are reviewed by authorised Cognia staff and are not shown on this dashboard.</p></div>`;
}

/* ---------- learner group review (temporary groups, educator confirms) ---------- */
function openGroup(id) {
 const admin = scopeAdmins()[0], ins = admin && insights(admin).find(i => i.id === id); if (!ins) return;
 const form = admin.form, q = form.qs[ins.qi], chosen = new Set(ins.students), st = stats(admin.students, form), t = topicOf(ins);
 store.set(SEEN, [...new Set([...seen(), id])]);
 const opt = ins.kind === 'pattern' ? q.options[ins.oi] : null;
 const what = opt ? `${ins.students.length} of ${st.scored} fully scored learners chose ${letter(ins.oi)} (${frac(opt.t)}) on item ${ins.qi + 1}.` : learnerWords(ins.observed);
 const reason = s => { const r = s.resp[ins.qi]; if (s.status !== 'sc' && s.status !== 'aw') return STATUS[s.status]; if (ins.kind === 'enrich') return `${total(s)} of ${form.max} points`; return q.kind === 'mc' ? (r.opt != null && r.state === 'scored' ? 'Chose ' + letter(r.opt) + ' (' + frac(q.options[r.opt].t) + ')' : CELL[cellState(r, q)][1]) : cellLabel(r, q); };
 const byName = (a, b) => a.name.localeCompare(b.name);
 const row = (s, sub) => `<li class="ev-pick-row"><label class="ev-pick-label"><input class="checkbox" type="checkbox" value="${esc(s.name)}"${chosen.has(s.name) ? ' checked' : ''}><span class="ev-stack ev-tight"><span class="text-body-base">${esc(s.name)}</span>${sub ? `<span class="text-body-small text-muted-foreground">${esc(reason(s))}</span>` : ''}</span></label>${s.status === 'sc' || s.status === 'aw' ? `<button type="button" class="ev-link ev-link-muted text-body-small" data-work="${s.idx}:${ins.qi}">View response${icon(II.chev)}</button>` : ''}</li>`;
 const inGroup = admin.students.filter(s => chosen.has(s.name)).sort(byName), others = admin.students.filter(s => !chosen.has(s.name)).sort(byName);
 const action = () => frac(learnerWords(store.get(EDITS, {})[id] || ins.action));
 const d = openSheet('Review suggested group', `<div class="ev-sheet-body">
  <div class="ev-stack ev-tight"><h3 class="text-heading font-semibold">${esc(t[1])}</h3><p class="ev-meta text-body-small text-muted-foreground"><span>${esc(admin.cls)}</span><span>${esc(form.title)}</span><span>${esc(form.date)}</span></p></div>
  <div class="ev-stack ev-gap-2"><h4 class="text-body-base font-semibold">What learners chose</h4><p class="text-body-base">${esc(what)}</p><button type="button" class="ev-link text-body-small font-semibold" data-sheet-show>Show me where${icon(I.arrow)}</button></div>
  <section class="ev-ai-box" aria-label="AI suggestion"><div class="ev-row ev-spread"><span class="ev-ai-label ev-row text-body-small font-semibold">${icon(I.spark)}AI suggestion</span><span class="ev-row"><button type="button" class="btn btn-ghost btn-sm" data-sheet-edit>${icon(I.pen)}Edit</button><button type="button" class="btn btn-ghost btn-sm" data-sheet-dismiss>Dismiss</button></span></div>
   ${ins.interpretation ? `<div class="ev-part"><h4 class="text-body-base font-semibold">Possible explanation</h4><p class="text-body-base text-muted-foreground">${esc(learnerWords(ins.interpretation))} ${esc(ins.question || 'Ask how they found their answer.')}</p></div>` : ''}
   <div class="ev-part" data-action-box><h4 class="text-body-base font-semibold">Suggested follow-up</h4><p class="text-body-base text-muted-foreground" data-action-text>${esc(action())}</p></div>
   <p class="text-body-small text-muted-foreground">A suggestion to review, based on the responses above. It does not establish why learners answered this way.</p></section>
  <div class="ev-stack"><div class="ev-row ev-spread"><h4 class="text-body-base font-semibold" data-group-count></h4><button type="button" class="ev-link text-body-small font-semibold" data-sheet-add aria-expanded="false">${icon(II.plus)}Add learners</button></div>
   <p class="text-body-small text-muted-foreground">This group is just for this follow-up. You can change who’s included.</p>
   <ul class="ev-pick-rows" aria-label="Suggested learners">${inGroup.map(s => row(s, false)).join('')}</ul>
   <div class="ev-stack" data-sheet-others hidden><p class="text-body-small font-semibold">Other learners in ${esc(admin.cls)}</p><ul class="ev-pick-rows" aria-label="Other learners">${others.map(s => row(s, true)).join('')}</ul></div>
   <p class="text-body-small" role="alert" data-group-error></p></div></div>
 <div class="ev-sheet-foot"><button type="button" class="btn btn-ghost btn-lg" data-close>Cancel</button><button type="button" class="btn btn-lg" data-group-go>Create follow-up${icon(I.arrow)}</button></div>`);
 const count = () => { d.querySelector('[data-group-count]').textContent = plural(d.querySelectorAll('input:checked').length, 'learner') + ' selected'; };
 count(); d.onchange = count;
 d.onclick = e => {
  const el = e.target.closest('button'); if (!el) return;
  if (el.hasAttribute('data-sheet-show')) { d.close(); V.q = ins.qi; V.opt = ins.kind === 'pattern' ? ins.oi : null; V.tab = 'items'; V.student = -1; draw(); host.querySelector(V.opt != null ? '#ev-opt-' + V.opt : '#ev-body')?.scrollIntoView({block: 'center'}); }
  else if (el.dataset.work) { const [si, qi] = el.dataset.work.split(':'); d.close(); V.student = +si; draw(); host.querySelector('#ev-work-' + qi)?.scrollIntoView({block: 'center'}); }
  else if (el.hasAttribute('data-sheet-dismiss')) { store.set(DISMISS, [...new Set([...dismissed(), id])]); d.close(); draw(); }
  else if (el.hasAttribute('data-sheet-add')) { const box = d.querySelector('[data-sheet-others]'); box.hidden = !box.hidden; el.setAttribute('aria-expanded', String(!box.hidden)); if (!box.hidden) box.querySelector('input')?.focus(); }
  else if (el.hasAttribute('data-sheet-edit')) {
   const boxEl = d.querySelector('[data-action-box]'); if (boxEl.querySelector('textarea')) return;
   const p = boxEl.querySelector('[data-action-text]'), f = document.createElement('div'); f.className = 'field';
   f.innerHTML = `<label class="label" for="ev-sheet-edit">Suggested follow-up</label><textarea class="textarea" id="ev-sheet-edit" rows="3">${esc(p.textContent)}</textarea><div class="ev-row"><button type="button" class="btn btn-sm" data-save>Save</button><button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancel</button></div>`;
   p.replaceWith(f); f.querySelector('textarea').focus();
   const restore = () => { const np = document.createElement('p'); np.className = 'text-body-base text-muted-foreground'; np.dataset.actionText = ''; np.textContent = action(); f.replaceWith(np); };
   f.querySelector('[data-save]').onclick = ev => { ev.stopPropagation(); const edits = store.get(EDITS, {}); edits[id] = f.querySelector('textarea').value.trim() || undefined; store.set(EDITS, edits); restore(); draw(); };
   f.querySelector('[data-cancel]').onclick = ev => { ev.stopPropagation(); restore(); };
  }
  else if (el.hasAttribute('data-group-go')) {
   const learners = [...d.querySelectorAll('input:checked')].map(i => i.value);
   if (!learners.length) { d.querySelector('[data-group-error]').textContent = 'Select at least one learner.'; return; }
   const record = {title: t[1].replace(/^Revisit /, '').replace(/^./, c => c.toUpperCase()), text: (ins.kind === 'enrich' ? 'Extend reasoning: ' : 'Check understanding: ') + action(), learners, cls: V.cls, grade: String(form.grade), subject: form.subject, standard: q.std, standards: [q.std], dok: ins.kind === 'enrich' ? 3 : q.dok, purpose: ins.kind === 'enrich' ? 'extend' : 'understand',
    sourceTitle: form.title + ', ' + form.date + ', ' + admin.version, sourceId: admin.id, question: q.prompt, observed: ins.observed, interpretation: ins.interpretation, suggestedItems: ins.followUp ? [ins.followUp] : [], covers: [STANDARDS[q.std], ins.followUp || q.prompt].filter(Boolean), createdAt: new Date().toISOString()};
   store.set('capFollowUpV1', record);
   try { sessionStorage.setItem('capFollowUpFlowV1', '1'); } catch {}
   location.href = 'CAP-T04-Setup.dc.html?' + new URLSearchParams({create: 'scratch', followup: '1', grade: form.grade, subject: form.subject, title: (ins.kind === 'enrich' ? 'Extension: ' : 'Follow-up: ') + form.title, returnTo: 'CAP-T13-Results.dc.html?' + new URLSearchParams({class: V.cls, form: form.id})});
  }
 };
}

/* ---------- events ---------- */
function focusBody() { const b = host.querySelector('#ev-body'); b && b.querySelector('h2,h3,button')?.focus({preventScroll: true}); }
function onClick(e) {
 const el = e.target.closest('[data-ev]'); if (!el) return;
 const [k, a, b, c] = el.dataset.ev.split(':');
 const admin = scopeAdmins()[0];
 if (k === 'item') { openItem(+a); return; }
 if (k === 'scoredetails') { openScoreDetails(); return; }
 if (k === 'activity') { openActivity(); return; }
 if (k === 'sc-tab') { V.scTab = a; draw(); host.querySelector(`[data-ev="sc-tab:${a}"]`)?.focus(); return; }
 if (k === 'bin') { V.pts = [+a, +b]; V.tab = 'students'; V.student = -1; draw(); host.querySelector('.ev-tabs [aria-pressed="true"]')?.focus(); return; }
 if (k === 'pts') { V.pts = null; draw(); return; }
 if (k === 'details') { openDetails(); return; }
 if (k === 'pick-grade') { const pop = el.closest('.popover'); pop.querySelectorAll('[data-ev^="pick-grade:"]').forEach(t => t.setAttribute('aria-pressed', String(t === el))); pop.querySelectorAll('[data-grade-grid]').forEach(g => { g.hidden = g.dataset.gradeGrid !== a; }); return; }
 if (k === 'ov-month') { V.month = Math.max(0, Math.min(NOW_MONTH, +a)); draw(); host.querySelector(el.closest('.ev-ov-nav') ? `.ev-ov-nav [aria-label="${el.getAttribute('aria-label')}"]` : `[data-ev="ov-month:${V.month}"]`)?.focus(); return; }
 if (k === 'ov-measure' || k === 'ov-subject') { V[k === 'ov-measure' ? 'measure' : 'subject'] = el.dataset.ev.slice(k.length + 1); draw(); host.querySelector(k === 'ov-measure' ? '.ev-measure-trigger' : '.ev-subj-btn')?.focus(); return; }
 if (k === 'ov-stds') { openStandards(el.dataset.ev.slice(8)); return; }
 if (k === 'pick-form' && a === 'overview') { V.overview = true; V.tab = 'summary'; V.student = -1; draw(); const url = new URL(location.href); url.searchParams.delete('form'); url.searchParams.delete('tab'); history.replaceState(null, '', url); host.querySelector('.ev-form-pick .ev-pick-trigger')?.focus(); return; }
 if (k === 'pick-form') V.overview = false;
 if (k === 'pick-cls' || k === 'pick-form') {
  if (k === 'pick-cls') { V.cls = a; V.form = (window.capEvidence.latestWithResults(a) || {form: FORMS.nl}).form.id; } else V.form = a;
  V.student = -1; V.q = 0; V.opt = null; V.std = ''; V.pts = null; draw();
  const url = new URL(location.href); url.searchParams.set('class', V.cls); if (V.overview) url.searchParams.delete('form'); else url.searchParams.set('form', V.form); history.replaceState(null, '', url);
  host.querySelector(k === 'pick-cls' ? '.ev-class-trigger' : '.ev-form-pick .ev-pick-trigger')?.focus(); return;
 }
 if (k === 'tab') { V.tab = a; V.student = -1; V.opt = null; V.pts = null; if (a !== 'items') V.std = ''; }
 else if (k === 'sort') { V.dir = V.sort === a ? -V.dir : 1; V.sort = a; }
 else if (k === 'q') { V.q = +a; V.opt = b != null ? +b : null; V.tab = 'items'; V.student = -1; }
 else if (k === 'std') { V.std = a; if (a) { V.q = FORMS[V.form].qs.findIndex(q => q.std === a); V.tab = 'items'; } V.student = -1; }
 else if (k === 'student' || k === 'work') { V.student = +a; draw(); if (b) host.querySelector('#ev-work-' + b)?.scrollIntoView({block: 'center'}); else host.querySelector('#ev-body h2')?.scrollIntoView({block: 'nearest'}); return; }
 else if (k === 'back') { V.student = -1; }
 else if (k === 'award') { const saved = store.get(SCORE_KEY, {}); saved[admin.id + ':' + a + ':' + b] = +c; store.set(SCORE_KEY, saved); draw(); host.querySelector('#ev-work-' + b)?.scrollIntoView({block: 'center'}); return; }
 else if (k === 'score-next') { const s = admin && admin.students.find(x => x.status === 'aw'); if (s) { V.student = s.idx; draw(); host.querySelector('#ev-work-' + s.resp.findIndex(r => r.state === 'pending'))?.scrollIntoView({block: 'center'}); return; } }
 else if (k === 'show') { const i = insights(admin).find(x => x.id === a); if (i) { V.q = i.qi; V.opt = i.kind === 'pattern' ? i.oi : null; V.tab = i.kind === 'enrich' ? 'responses' : 'items'; } draw(); host.querySelector(V.opt != null ? '#ev-opt-' + V.opt : '#ev-body')?.scrollIntoView({block: 'center'}); return; }
 else if (k === 'group') { openGroup(a); return; }
 else if (k === 'dismiss') { store.set(DISMISS, [...new Set([...dismissed(), a])]); }
 else if (k === 'restore') { store.set(DISMISS, dismissed().filter(x => x !== a)); }
 else if (k === 'edit') {
  const cardEl = el.closest('[data-insight]'), p = cardEl.querySelector('[data-action-text]');
  if (cardEl.querySelector('textarea')) return;
  const box = document.createElement('div'); box.className = 'field';
  box.innerHTML = `<label class="label" for="ev-edit-${hash(a)}">Suggested action</label><textarea class="textarea" id="ev-edit-${hash(a)}" rows="3">${esc(p.textContent)}</textarea><div class="ev-row"><button type="button" class="btn btn-sm" data-save>Save</button><button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancel</button></div>`;
  p.replaceWith(box); box.querySelector('textarea').focus();
  box.querySelector('[data-save]').onclick = () => { const edits = store.get(EDITS, {}); edits[a] = box.querySelector('textarea').value.trim() || undefined; store.set(EDITS, edits); draw(); };
  box.querySelector('[data-cancel]').onclick = () => draw();
  return;
 }
 else if (k === 'open') { V.form = a; V.tab = 'summary'; }
 else if (k === 'school') { V.school = a; V.cls = 'all'; V.tab = 'summary'; }
 else if (k === 'cls') { V.cls = a; V.tab = ROLE === 'school' ? 'results' : 'summary'; }
 else if (k === 'csv') { exportCsv(); return; }
 draw(); if (k === 'tab' || k === 'back') host.querySelector('.ev-tabs [aria-pressed="true"]')?.focus();
}
function onChange(e) {
 const k = e.target.dataset.filter; if (!k) return;
 const v = e.target.value;
 if (k === 'threshold') V.threshold = +v; else if (k === 'dim') V.dim = v;
 else { V[k === 'grade' ? 'grade' : k] = k === 'grade' ? +v : v; if (k === 'cls' && ROLE === 'educator') V.form = (window.capEvidence.latestWithResults(v) || {form: FORMS.nl}).form.id; if (k === 'school' || k === 'grade') { V.cls = 'all'; V.form = formsForScope()[0]?.id || V.form; } V.student = -1; V.q = 0; V.opt = null; V.std = ''; }
 draw(); host.querySelector('[data-filter="' + k + '"]')?.focus();
 const url = new URL(location.href); if (ROLE === 'educator') { url.searchParams.set('class', V.cls); url.searchParams.set('form', V.form); } history.replaceState(null, '', url);
}
function exportCsv() {
 const form = FORMS[V.form], admins = scopeAdmins(), cmp = comparable(admins), rows = rowsOf(cmp.main), st = stats(rows, form);
 const scope = ROLE === 'educator' ? V.cls : (V.school === 'all' ? 'All schools' : V.school) + (V.cls === 'all' ? '' : ', ' + V.cls);
 const data = [['Observed results (sample data)'], ['Assessment', form.title], ['Scope', scope], ['Grade', form.grade], ['Subject', form.subject], ['Date', form.date], ['Version', cmp.version], ['Questions', form.qs.length], ['Possible points', form.max],
  ['Assigned', st.assigned], ['Started', st.started], ['Submitted', st.submitted], ['Fully scored', st.scored], ['Awaiting scoring', st.aw], ['Not started', st.ns], ['In progress', st.ip], [],
  ['Score statistics use fully scored submissions only. Missing and unscored work is not counted as zero.'], ['Average points', st.scored ? one(st.avg) : ''], ['Median', st.scored ? one(st.median) : ''], ['Range', st.scored ? st.min + ' to ' + st.max : ''], [], ['Points earned', 'Students'], ...st.dist.map((c, v) => [v, c]), [],
  ['Question', 'Standard', 'Possible points', 'Full credit', 'Partial credit', 'No credit', 'Unanswered'], ...form.qs.map((q, i) => { const s = questionStats(rows, form, i); return ['Q' + (i + 1), q.std, q.pts, s.full, s.partial, s.none, s.unanswered]; }), []];
 if (ROLE === 'educator') { data.push(['Student', 'Status', 'Points earned']); rows.forEach(s => data.push([s.name, STATUS[s.status], s.status === 'sc' ? total(s) : ''])); }
 else data.push(['Student-level and subgroup data are not included. Exports apply the same privacy rules as the report (simulated minimum group size ' + V.threshold + ').']);
 data.push([], ['Limited evidence from ' + form.qs.length + ' questions. Consider alongside other classroom work. Results from different assessments or versions are not combined.']);
 const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data.map(r => r.map(v => '"' + term(v).replaceAll('"', '""') + '"').join(',')).join('\r\n')], {type: 'text/csv'})); a.download = 'Observed-results-' + form.id + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function mount() {
 const main = document.querySelector('main') || document.querySelector('.sg-head')?.parentElement; if (!main || main.querySelector('.ev-report')) return;
 host = document.createElement('section'); host.className = 'ev-report'; host.setAttribute('aria-label', 'Observed results');
 const empty = main.querySelector('.results-first-use');
 main.replaceChildren(host); if (empty) main.prepend(empty);
 host.addEventListener('click', onClick); host.addEventListener('change', onChange);
 host.addEventListener('pointermove', actHover); host.addEventListener('pointerout', e => { if (!e.relatedTarget || !e.target.closest('.ev-act-area')?.contains(e.relatedTarget)) actLeave(e); });
 host.addEventListener('input', e => {
  const box = e.target.closest('[data-pick-search]'); if (!box) return;
  const pop = box.closest('.popover'), v = box.value.trim().toLowerCase(); let shown = 0;
  pop.querySelectorAll('.ev-pick-opt[data-pick-text]').forEach(o => { o.hidden = !!v && !o.dataset.pickText.includes(v); if (!o.hidden) shown++; });
  pop.querySelectorAll('[data-pick-group]').forEach(g => { g.hidden = !g.querySelector('.ev-pick-opt:not([hidden])'); });
  pop.querySelector('[data-pick-none]').hidden = shown > 0;
 });
 draw();
 if (params.has('score') && ROLE === 'educator') { host.querySelector('[data-ev="score-next"]')?.click(); return; }
 if (params.has('question')) { V.tab = ['insights','responses'].includes(params.get('tab')) ? params.get('tab') : 'items'; draw(); host.querySelector(V.opt != null ? '#ev-opt-' + V.opt : '#ev-body')?.scrollIntoView({block: 'center'}); }
}
window.addEventListener('load', () => setTimeout(mount, 100));
})();
