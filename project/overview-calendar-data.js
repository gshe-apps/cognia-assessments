/* Sample calendar records shared by Overview and the linked detail screens. */
(() => {
 const question = (id, stem, options, correct, marks = 1) => ({id, stem, options, correct, marks, type:'Multiple choice'});
 const expressions = [
  question('expressions-1','Which expression is equal to 3x + 2x?',['5x','6x','5','x'],0,4),
  question('expressions-2','What is the value of 2x + 5 when x = 4?',['11','13','14','18'],1,4),
  question('expressions-3','Which term is like 3x?',['2x','3y','3','x²'],0),
  question('expressions-4','Which expression means 7 more than twice n?',['7n + 2','2n − 7','2n + 7','n + 14'],2)
 ];
 const events = [
  {id:'algebra-expressions',day:0,type:'Formative',start:510,end:555,title:'Algebra: Expressions',classLabel:'Grade 5A',grade:'5',status:'check',questions:expressions,
   scores:[
    ['Aiden Brooks',[4,4,1,1]],['Amara Singh',[4,3,1,1]],['Ben Clarke',[3,3,1,1]],
    ['Chloe Martin',[4,4,1,1]],['Daniel Kim',[3,2,1,1]],['Emma Lewis',[4,2,1,1]]
   ]},
  {id:'fractions-check',day:1,type:'Formative',start:570,end:615,title:'Fractions check',classLabel:'Grade 5A',grade:'5',status:'review',learnerCount:6,responsesToScore:2},
  {id:'unit-4-assessment',day:2,type:'Summative',start:510,end:570,title:'Unit 4 Test',classLabel:'Grade 7A',grade:'7',status:'check',
   questions:[question('unit-4-1','What is 25% of 80?',['15','20','25','40'],1),question('unit-4-2','A value increases from 40 to 50. What is the percentage increase?',['10%','20%','25%','50%'],2)],
   scores:[
    [1,1],[1,1],[1,0],[1,1],[0,1],[1,1],
    [1,0],[1,1],[1,1],[0,0],[1,1],[1,1],
    [1,1],[0,1],[1,1],[1,0],[1,1],[1,1],
    [1,1],[1,0],[1,1],[0,0],[1,1],[1,1]
   ].map((marks, index) => [`Learner ${index + 1}`, marks])},
  {id:'graphing-practice',day:2,type:'Formative',start:780,end:825,title:'Graphing Practice',classLabel:'Grade 7B',grade:'7',status:'pending',learnerCount:22,
   questions:[question('graph-1','Which point lies on the y-axis?',['(2, 0)','(0, 3)','(3, 2)','(1, 1)'],1),question('graph-2','What is the x-coordinate of (−2, 4)?',['−2','2','4','−4'],0)]},
  {id:'ratios-exit-ticket',day:3,type:'Formative',start:660,end:690,title:'Ratios Exit Ticket',classLabel:'Grade 6B',grade:'6',status:'pending',learnerCount:24,
   questions:[question('ratio-1','Which ratio is equal to 2:3?',['4:6','3:2','2:5','6:4'],0),question('ratio-2','There are 3 red and 5 blue counters. What is the ratio of red to blue?',['5:3','3:5','3:8','8:3'],1)]},
  {id:'transformations-quiz',day:3,type:'Screeners',start:570,end:615,title:'Transformations Quiz',classLabel:'Grade 6A',grade:'6',status:'pencil',standard:'6.NS.C.8',
   questions:[question('transform-1','Point (2, 3) moves 4 units right. Where is it now?',['(6, 3)','(2, 7)','(−2, 3)','(4, 3)'],0),question('transform-2','Point (5, 1) moves 2 units up. Where is it now?',['(7, 1)','(5, 3)','(3, 1)','(5, −1)'],1)]}
 ];
 // November schedule examples. Day offsets are relative to the sample week starting Nov 16.
 const scheduledSamples = [
  ['number-patterns', -12, 'Number Patterns', '5', 'A', 540, 'What comes next: 4, 8, 12, 16?', ['20','18','22','24']],
  ['geometry-basics', -10, 'Geometry Basics', '5', 'B', 600, 'How many sides does a pentagon have?', ['5','4','6','8']],
  ['data-and-graphs', -5, 'Data & Graphs', '6', 'A', 570, 'Which graph best shows change over time?', ['Line graph','Pie chart','Pictograph','Tally chart']],
  ['measurement', 4, 'Measurement', '5', 'B', 600, 'How many centimetres are in 2 metres?', ['200','20','2','2000']],
  ['angles-and-shapes', 8, 'Angles & Shapes', '6', 'A', 510, 'How many degrees are in a right angle?', ['90','45','180','360']],
  ['shape-properties', 8, 'Shape Properties', '5', 'A', 570, 'How many right angles does a rectangle have?', ['4','2','1','0']],
  ['area-and-perimeter', 8, 'Area & Perimeter', '6', 'B', 660, 'What is the perimeter of a square with sides of 5 cm?', ['20 cm','10 cm','25 cm','15 cm']],
  ['fraction-review', 8, 'Fractions Review', '5', 'B', 780, 'Which fraction is equivalent to one half?', ['2/4','1/3','3/4','1/4']],
  ['algebra-review', 10, 'Algebra Review', '7', 'A', 600, 'What is x if x + 5 = 12?', ['7','5','12','17']],
 ];
 for (const [id, day, title, grade, classGroup, start, stem, options] of scheduledSamples) {
  events.push({id, day, title, grade, classLabel:`Grade ${grade}${classGroup}`, start, end:start+30,
   type:'Formative', status:'pending', learnerCount:24, questions:[question(id+'-1',stem,options,0)]});
 }
 // Illustrative scheduled ELA assessment, using the same test as the library.
 const reading=(window.cogniaAssessmentForms||[]).find(f=>f.id==='reading');
 if(reading)events.push({id:'reading-comprehension-example',title:reading.title,grade:reading.grade,subject:reading.subject,standard:reading.standard,classLabel:'Grade 6C',type:'Formative',status:'pending',day:4,start:540,end:570,learnerCount:28,questions:reading.items||reading.questions||[]});
  const addDays = (date, count) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
 const today = new Date(2026, 10, 18); // Reference date for the prototype scenario.
 const weekStart = addDays(today, -((today.getDay() + 6) % 7));
 const date = event => event.date || addDays(weekStart, event.day);
 const subject = 'Mathematics';
 const assessment = event => {
  const page = 'CAP-T05-Questions.dc.html';
  const test = {id:'calendar-'+event.id,title:event.title,subject:event.subject||subject,grade:event.grade,standard:event.standard||'',page,questions:event.questions,
   state:{chosen:event.questions.map(q=>q.id),written:Object.fromEntries(event.questions.map(q=>[q.id,q])),edits:{}}};
  return {title:event.title,active:test.id,tests:[test],origin:'builder'};
 };
 /* 27 Nov: assessment results shown on Overview, Results. Each opens Results with its own sample scores.
    Standards are Common Core (Mathematics) and NGSS (Science) codes. */
 const overviewResults = [
  {title:'Fractions on a number line', cls:'Grade 6A', skill:'Fractions', date:'2 Nov', pct:29, standard:'6.NS.C.6'},
  {title:'Ratios and rates', cls:'Grade 6B', skill:'Ratios', date:'29 Oct', pct:36, standard:'6.RP.A.3'},
  {title:'Equivalent fractions', cls:'Grade 5B', skill:'Fractions', date:'26 Oct', pct:41, standard:'5.NF.A.1'},
  {title:'Expressions and equations', cls:'Grade 7B', skill:'Algebra', date:'31 Oct', pct:44, standard:'7.EE.A.1'},
  {title:'Volume of prisms', cls:'Grade 5A', skill:'Geometry', date:'1 Nov', pct:63, standard:'5.MD.C.5'},
  {title:'Equations quiz', cls:'Grade 7B', skill:'Algebra', date:'22 Oct', pct:41, standard:'7.EE.B.4'},
  {title:'Ecosystems check', cls:'Grade 6B', skill:'Life science', date:'20 Oct', pct:45, standard:'MS-LS2-1'},
  {title:'Percent and ratio review', cls:'Grade 7A', skill:'Ratios', date:'30 Oct', pct:50, standard:'7.RP.A.3'},
  {title:'Data and graphs', cls:'Grade 6A', skill:'Data', date:'15 Oct', pct:54, standard:'6.SP.B.4'},
  {title:'Forces and motion', cls:'Grade 7A', skill:'Physical science', date:'28 Oct', pct:56, standard:'MS-PS2-2'},
  {title:'Geometry basics', cls:'Grade 5B', skill:'Geometry', date:'13 Oct', pct:58, standard:'5.G.B.3'},
  {title:'Weather and climate', cls:'Grade 5A', skill:'Earth science', date:'8 Oct', pct:62, standard:'MS-ESS2-5'},
  {title:'Simplifying expressions', cls:'Grade 5A', skill:'Algebra', date:'6 Oct', pct:67, standard:'5.OA.A.2'}
 ];
 const sciences = ['Life science','Physical science','Earth science'];
 const classSizes = {'Grade 5A':24, 'Grade 5B':24, 'Grade 6A':24, 'Grade 6B':22, 'Grade 7A':24, 'Grade 7B':22};
 // The learners Overview lists below benchmark come first in their class, then the rest of the roster.
 const named = {'Grade 6A':['Mason Reed','Lily Chen','Ava Johnson','Sofia Rossi'], 'Grade 6B':['Noah Patel','Zoe Martinez','Oliver Hughes'],
  'Grade 7B':['Ethan Wright','Isla Nguyen'], 'Grade 7A':['Mia Thompson'], 'Grade 5B':['Liam O’Brien'], 'Grade 5A':['Jack Wilson']};
 const roster = ['Aiden Brooks','Amara Singh','Ben Clarke','Chloe Martin','Daniel Kim','Emma Lewis','Finn Walker','Grace Lee','Harper Scott','Isaac Turner',
  'Jade Morgan','Kai Robinson','Leo Adams','Maya Patel','Nina Lopez','Owen Hall','Priya Shah','Quinn Baker','Ruby Evans','Sam Carter',
  'Tara Young','Uma Reddy','Victor Diaz','Willow Green','Xavier Bell','Yara Hassan'];
 const slug = text => String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
 const months = {Feb:1, Apr:3, Jun:5, Sep:8, Oct:9, Nov:10};
 const resultEvent = result => {
  const id = 'result-' + slug(result.title) + '-' + slug(result.cls);
  const size = classSizes[result.cls] || 24;
  const names = [...(named[result.cls] || []), ...roster].slice(0, size);
  // Five items worth two marks each. Scores spread around the result and add up to it exactly.
  const items = 5, max = items * 2;
  const spread = [-4, 4, -2, 2, -3, 3, -1, 1, 0, 0];
  const scores = names.map((name, i) => Math.max(0, Math.min(max, Math.round(result.pct / 10 + spread[i % spread.length]))));
  // The learners Overview names score lowest.
  const low = (named[result.cls] || []).length;
  for (let i = 0; i < low; i++) scores[i] = Math.min(scores[i], Math.max(0, Math.floor(result.pct / 10) - 1));
  let gap = Math.round(result.pct * size / 10) - scores.reduce((t, n) => t + n, 0);
  for (let i = size - 1; gap !== 0 && i >= low; i = i > low ? i - 1 : size - 1) {
   const step = Math.sign(gap);
   if (scores[i] + step >= 0 && scores[i] + step <= max) { scores[i] += step; gap -= step; }
  }
  // Earlier items are easier: marks fill items in order, one mark at a time.
  const byItem = total => { const marks = Array(items).fill(0); for (let n = 0; n < total; n++) marks[n % items]++; return marks; };
  const [day, month] = result.date.split(' ');
  return {id, title:result.title, classLabel:result.cls, grade:result.cls.match(/\d/)[0], type:'Formative', status:'check',
   subject:sciences.includes(result.skill) ? 'Science' : 'Mathematics', date:new Date(2026, months[month], Number(day)),
   questions:Array.from({length:items}, (_, n) => question(id + '-' + (n + 1), result.skill + ', item ' + (n + 1), ['A','B','C','D'], 0, 2)),
   scores:names.map((name, i) => [name, byItem(scores[i])])};
 };
 const overviewEvents = overviewResults.map(resultEvent);
 overviewResults.forEach((result, i) => { result.id = overviewEvents[i].id; });
 /* 9 Dec 2026: older results, shown only in a class's full assessment list on Results (not on Overview or in the
    weekly figures), so a class has more than five assessments to page through. */
 const historyResults = [
  {title:'Line plots and data', cls:'Grade 5A', skill:'Data', date:'29 Sep', pct:71, standard:'5.MD.B.2'},
  {title:'Adding fractions', cls:'Grade 5A', skill:'Fractions', date:'22 Sep', pct:48, standard:'5.NF.A.2'},
  {title:'Numerical patterns', cls:'Grade 5A', skill:'Algebra', date:'15 Sep', pct:55, standard:'5.OA.B.3'},
  {title:'Properties of matter', cls:'Grade 5A', skill:'Physical science', date:'8 Sep', pct:66, standard:'5-PS1-3'},
  // Grade 6A across the school year: two fraction Standards, for Class growth on Results (illustrative).
  {title:'Equivalent fractions', cls:'Grade 6A', skill:'Fractions', date:'30 Oct', pct:54, standard:'6.NS.B.4'},
  {title:'Equivalent fractions check', cls:'Grade 6A', skill:'Fractions', date:'18 Sep', pct:47, standard:'6.NS.B.4'},
  {title:'Placing fractions on a number line', cls:'Grade 6A', skill:'Fractions', date:'17 Sep', pct:41, standard:'6.NS.C.6'},
  {title:'Equivalent fractions review', cls:'Grade 6A', skill:'Fractions', date:'11 Jun', pct:42, standard:'6.NS.B.4'},
  {title:'Number line review', cls:'Grade 6A', skill:'Fractions', date:'9 Jun', pct:45, standard:'6.NS.C.6'},
  {title:'Equivalent fractions practice', cls:'Grade 6A', skill:'Fractions', date:'16 Apr', pct:36, standard:'6.NS.B.4'},
  {title:'Fractions on the number line quiz', cls:'Grade 6A', skill:'Fractions', date:'14 Apr', pct:39, standard:'6.NS.C.6'},
  {title:'Equivalent fractions warm-up', cls:'Grade 6A', skill:'Fractions', date:'12 Feb', pct:31, standard:'6.NS.B.4'},
  {title:'Number line basics', cls:'Grade 6A', skill:'Fractions', date:'10 Feb', pct:35, standard:'6.NS.C.6'}
 ];
 const historyEvents = historyResults.map(resultEvent);
 historyResults.forEach((result, i) => { result.id = historyEvents[i].id; });
 /* 9 Dec 2026: Workflow 01, illustrative results with item-level evidence (Standard, skill, DOK) and unscored
    responses (null). Illustrative data only, until the recommendation thresholds and business rules are confirmed. */
 const workflowEvent = (result, items, names, rows, extra) => {
  const id = 'result-' + slug(result.title) + '-' + slug(result.cls), [day, month] = result.date.split(' ');
  result.id = id;
  return {id, title:result.title, classLabel:result.cls, grade:result.cls.match(/\d/)[0], type:'Formative', status:'check', subject:'Mathematics',
   date:new Date(2026, months[month], Number(day)), illustrative:true, ...extra,
   questions:items.map(([name, std, skill, dok, marks, pattern], n) => ({...question(id + '-' + (n + 1), name, ['A','B','C','D'], 0, marks), name, std, skill, dok, pattern})),
   scores:names.map((name, i) => [name, rows[i]])};
 };
 const inContext = {title:'Fractions in context', cls:'Grade 5A', skill:'Fractions', date:'4 Nov', pct:72, standard:'5.NF.A.1'};
 const quiz = {title:'Fraction foundations quiz', cls:'Grade 5B', skill:'Fractions', date:'5 Nov', pct:96, standard:'5.NF.A.1'};
 const addUnlike = 'Adding fractions with unlike denominators';
 historyResults.unshift(inContext, quiz);
 historyEvents.unshift(
  workflowEvent(inContext, [
   ['Identify an equivalent fraction', '5.NF.A.1', 'Equivalent fractions', 1, 1, 'Chooses a fraction with the same numerator'],
   ['Generate equivalent fractions', '5.NF.A.1', 'Equivalent fractions', 1, 2, 'Multiplies only the numerator'],
   ['Find a common denominator', '5.NF.A.1', addUnlike, 2, 2, 'Uses the larger denominator without renaming the other fraction'],
   ['Add 2/3 and 1/4', '5.NF.A.1', addUnlike, 2, 2, 'Adds numerators and denominators (2/3 + 1/4 = 3/7)'],
   ['Add mixed numbers with unlike denominators', '5.NF.A.1', addUnlike, 2, 2, 'Renames only one of the fractions'],
   ['Solve a recipe problem with fractions', '5.NF.A.2', 'Solving word problems with fractions', 3, 3, 'Does not check whether the answer is reasonable']],
   ['Pieter van Wyk', 'Jack Wilson', ...roster, 'Thandi Mokoena', 'Zara Ahmed'],
   [[1,2,0,1,0,2],[1,2,1,1,0,2],[1,1,0,1,1,2],[1,2,1,0,1,2],[0,2,0,1,1,2],[1,2,0,1,1,2],[1,2,1,1,1,2],[1,1,0,1,1,2],[1,2,1,0,1,2],
    [1,null,2,2,1,2],[1,null,2,1,2,2],[1,null,1,2,2,2],
    [1,2,2,2,2,2],[1,2,2,2,2,2],[1,2,2,2,1,2],[1,2,2,1,2,2],[1,2,2,1,1,2],[1,2,1,2,2,2],[1,1,2,2,1,2],[1,2,2,1,1,2],[1,2,1,2,1,2],
    [1,2,2,1,2,2],[0,2,2,1,2,2],[1,2,1,2,1,2],[1,1,2,1,2,2],[1,2,2,1,1,2],[1,2,1,1,2,2],[1,2,2,1,1,2],[1,2,1,2,1,2],[1,2,2,1,1,2]],
   {insight:{target:addUnlike, gap:'finding a common denominator', can:'establish common denominators and correctly add fractions with unlike denominators'},
    depth:'Deeper reasoning is relevant to 5.NF.A.1 and 5.NF.A.2: learners apply equivalent fractions to solve problems.'}),
  workflowEvent(quiz, [
   ['Identify an equivalent fraction', '5.NF.A.1', 'Equivalent fractions', 1, 2, 'Chooses a fraction with the same numerator'],
   ['Generate equivalent fractions', '5.NF.A.1', 'Equivalent fractions', 1, 2, 'Multiplies only the numerator'],
   ['Simplify a fraction', '5.NF.A.1', 'Equivalent fractions', 1, 2, 'Divides only the numerator'],
   ['Rename two fractions with a common denominator', '5.NF.A.1', 'Equivalent fractions', 1, 2, 'Uses the larger denominator without renaming'],
   ['Explain why two fractions are equivalent', '5.NF.A.1', 'Equivalent fractions', 2, 2, 'Describes the rule without reasons']],
   [...(named['Grade 5B'] || []), ...roster].slice(0, 24),
   [[2,2,2,1,1], ...Array.from({length:23}, (_, i) => i < 8 ? [2,2,2,2,1] : [2,2,2,2,2])],
   {insight:{target:'Equivalent fractions', gap:'generating equivalent fractions', can:'generate and explain equivalent fractions'},
    depth:'Deeper reasoning is relevant to 5.NF.A.1: learners use equivalent fractions to add and subtract fractions with unlike denominators.'}));
 const selected = new URLSearchParams(location.search).get('calendarEvent');
 const results = {
  entries: events.filter(event => event.status === 'check'),
  href: event => 'CAP-T13-Results.dc.html?calendarEvent=' + encodeURIComponent(event.id),
  reviewKey: event => 'cogniaResultReviewConfirmed:' + event.id,
  dismissedKey: 'cogniaResultsReadyConfirmedDismissed',
  // A changed score set makes the result ready for review again.
  revision: event => JSON.stringify(event.scores.map(([,points]) => points)),
  read(key) {
   try { return localStorage.getItem(key); } catch { return null; }
  },
  write(key,value) {
   try { localStorage.setItem(key,value); } catch {}
  },
  isReviewed(event) { return this.read(this.reviewKey(event)) === this.revision(event); },
  markReviewed(event) { this.write(this.reviewKey(event),this.revision(event)); }
 };
 /* 20 Nov: the calendar's draft (Transformations Quiz, Grade 6A) is also a saved draft, once per browser, so Overview
    Drafts and Tests, Drafts list it first and it opens in the builder like any other draft. */
 try {
  const archiveKey = 'cogniaAssessmentArchiveV1', seedKey = 'cogniaCalendarDraftSeedV1';
  const draftEvent = events.find(event => event.status === 'pencil');
  if (draftEvent && !localStorage.getItem(seedKey)) {
   const entries = JSON.parse(localStorage.getItem(archiveKey) || '[]');
   if (!entries.some(entry => entry?.status === 'draft' && entry.title === draftEvent.title)) {
    entries.push({id:'calendar-draft-' + draftEvent.id, title:draftEvent.title, status:'draft', sample:true, classLabel:draftEvent.classLabel,
     updatedAt:new Date().toISOString(), model:assessment(draftEvent)});
    localStorage.setItem(archiveKey, JSON.stringify(entries));
   }
   localStorage.setItem(seedKey, new Date().toISOString());
  }
 } catch {}
 window.capOverviewCalendar = {events,date,subject,assessment,today,weekStart,addDays,results,overviewResults,resultEvents:overviewEvents,historyResults,historyEvents,
  event:events.find(event=>event.id===selected) || overviewEvents.find(event=>event.id===selected) || historyEvents.find(event=>event.id===selected)};
})();
