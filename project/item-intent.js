// Intent engine for the Items screen (7 Dec 2026). Kept apart from the screen so it can later be swapped for a validated
// service and reused by Tests, Test details, Assessments and Results: understand intent, recommend, explain, evaluate,
// identify gaps, improve. Everything here is deterministic keyword and metadata matching on prototype data. It does not
// claim AI analysis, psychometric evidence or validated alignment.
(function () {
  const goalOfStd = {'5.NF.A.1':'Add and subtract fractions','5.NF.A.2':'Add and subtract fractions','5.MD.C.5':'Measure area and volume','5.NBT.B.6':'Divide whole numbers','5.OA.A.1':'Evaluate numerical expressions','4.OA.A.3':'Solve multi-step word problems','4.MD.A.2':'Solve measurement problems','6.EE.A.2':'Evaluate expressions','7.RP.A.3':'Use ratios and proportions','7.EE.B.4':'Solve equations','L.8.1':'Use correct grammar','RI.7.2':'Identify central ideas','L.6.4':'Determine word meaning'};
  const topics = {'Add and subtract fractions':'fractions','Measure area and volume':'area and volume','Divide whole numbers':'division','Evaluate numerical expressions':'numerical expressions','Solve multi-step word problems':'multi-step word problems','Solve measurement problems':'measurement','Evaluate expressions':'expressions','Use ratios and proportions':'ratios and proportions','Solve equations':'equations','Use correct grammar':'grammar','Identify central ideas':'central ideas','Determine word meaning':'word meaning'};
  const verbs = {'Add and subtract fractions':'add and subtract fractions with unlike denominators','Measure area and volume':'work out area and volume','Divide whole numbers':'divide whole numbers','Evaluate numerical expressions':'evaluate numerical expressions','Solve multi-step word problems':'solve multi-step word problems','Solve measurement problems':'solve measurement problems','Evaluate expressions':'evaluate expressions','Use ratios and proportions':'use ratios and proportions','Solve equations':'solve equations','Use correct grammar':'use correct grammar','Identify central ideas':'identify the central idea of a text','Determine word meaning':'work out the meaning of unfamiliar words'};
  const stdTitles = {'5.NF.A.1':'Add and subtract fractions with unlike denominators','5.NF.A.2':'Solve word problems involving addition and subtraction of fractions','5.MD.C.5':'Relate volume to multiplication and addition','5.NBT.B.6':'Find whole-number quotients with up to four-digit dividends','5.OA.A.1':'Use parentheses, brackets or braces in numerical expressions','4.OA.A.3':'Solve multistep word problems with whole numbers','4.MD.A.2':'Solve word problems involving measurement','6.EE.A.2':'Write, read and evaluate expressions with variables','7.RP.A.3':'Use proportional relationships to solve multistep problems','7.EE.B.4':'Solve word problems using equations and inequalities','L.8.1':'Demonstrate command of standard English grammar','RI.7.2':'Determine central ideas of a text and how they develop','L.6.4':'Determine the meaning of unknown words and phrases'};
  // Assessment focus areas per learning goal. Where a goal has no catalogue, the focus areas are kinds of evidence from DOK and item type.
  const focusCatalogue = {'Add and subtract fractions':['Finding common denominators','Creating equivalent fractions','Adding and subtracting unlike fractions','Applying fractions in context','Identifying misconceptions']};
  const kinds = {recall:'Recall and procedure', apply:'Application in context', reason:'Reasoning and explanation'};
  const purposes = {
    understand:{label:'Check understanding', example:'Check understanding of a concept', aim:'can', rank:['Recall and procedure','Application in context']},
    gaps:{label:'Identify learning gaps', example:'Identify learning gaps', aim:'can', tail:', and where they go wrong', rank:['Identifying misconceptions','Reasoning and explanation']},
    ready:{label:'Assess readiness', example:'Assess readiness for the next topic', aim:'are ready to move on from being able to', rank:[]},
    solve:{label:'Evaluate problem-solving', example:'Evaluate problem-solving skills', aim:'can apply what they know to', tail:' in unfamiliar problems', rank:['Applying fractions in context','Application in context','Reasoning and explanation']},
  };
  const goalKeys = [[/fraction|denominator|numerator/,'Add and subtract fractions'],[/area|volume/,'Measure area and volume'],[/divid|division|quotient|sharing/,'Divide whole numbers'],[/order of operations|numerical expression|bracket|parenthes/,'Evaluate numerical expressions'],[/ratio|percent|proportion|discount/,'Use ratios and proportions'],[/equation|solve for/,'Solve equations'],[/expression|variable/,'Evaluate expressions'],[/measure|speed|distance/,'Solve measurement problems'],[/word problem|multi-?step/,'Solve multi-step word problems'],[/grammar|agreement|sentence/,'Use correct grammar'],[/main idea|central idea|summar|comprehension/,'Identify central ideas'],[/vocabular|word meaning|meaning of|unknown word/,'Determine word meaning']];

  const dok = it => Number(String(it.req || '').match(/depth of knowledge\s+(\d+)/i)?.[1] || window.capItemQuality?.dokOf?.(it) || 1);
  const points = it => Number(String(it.req || '').match(/(\d+) points?/i)?.[1] || 1);
  const goalOf = it => goalOfStd[it.std] || it.std;
  const kindOf = it => it.type === 'Text' || dok(it) >= 3 ? kinds.reason : dok(it) >= 2 ? kinds.apply : kinds.recall;
  const focusOf = it => Array.isArray(it.skills) && it.skills.length ? it.skills : [kindOf(it)];
  const focusAreas = goal => focusCatalogue[goal] || Object.values(kinds);
  const lower = x => x.charAt(0).toLowerCase() + x.slice(1);
  const joinAnd = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  const subjectName = s => ({Maths:'Mathematics', ELA:'English language arts'}[s] || s);

  // Reads a typed question. Returns what it found and what it could not tell, so the screen can ask instead of assuming.
  function interpret(text, items) {
    const t = String(text || '').toLowerCase();
    const grade = (t.match(/grade\s*(\d{1,2})|(\d{1,2})(?:st|nd|rd|th)[ -]grade/) || []).slice(1).find(Boolean) || '';
    const hit = goalKeys.find(([re, goal]) => re.test(t) && items.some(it => goalOf(it) === goal));
    const purpose = /gap|struggl|misconception|difficult|mistake|go wrong/.test(t) ? 'gaps' : /ready|readiness|progress|move on|next topic|master/.test(t) ? 'ready' : /problem.solving|solve problems|apply|real|practical|context|everyday|word problem/.test(t) ? 'solve' : 'understand';
    if (!hit) return {text, goal:'', subject:'', grade, purpose, missing:['goal']};
    const inGoal = items.filter(it => goalOf(it) === hit[1]);
    const gradeKnown = grade && inGoal.some(it => it.grade === grade);
    return {text, goal:hit[1], subject:inGoal[0].subject, grade:gradeKnown ? grade : '', purpose, askedGrade:grade && !gradeKnown ? grade : '', missing:gradeKnown ? [] : ['grade']};
  }
  const objective = i => i.goal ? 'Understand whether ' + (i.grade ? 'Grade ' + i.grade + ' ' : 'my ') + 'learners ' + purposes[i.purpose].aim + ' ' + verbs[i.goal] + (purposes[i.purpose].tail || '') + '.' : '';
  const context = i => [i.grade && 'Grade ' + i.grade, i.subject && subjectName(i.subject), i.goal && topics[i.goal], purposes[i.purpose].label].filter(Boolean);
  const inIntent = (i, it) => !!i.goal && goalOf(it) === i.goal && (!i.grade || it.grade === i.grade) && (!i.subject || it.subject === i.subject);

  // Ranks items for the intent: the purpose's focus areas first, then items that add a focus area the selection lacks.
  function recommend(i, items, selectedIds) {
    const chosen = items.filter(it => selectedIds.has(it.id) && inIntent(i, it));
    const have = new Set(chosen.flatMap(focusOf)), rank = purposes[i.purpose].rank;
    const score = it => { const f = focusOf(it); return (f.some(x => rank.includes(x)) ? 2 : 0) + (f.some(x => !have.has(x)) ? 1 : 0) + (i.purpose === 'gaps' && it.why ? 1 : 0); };
    return items.filter(it => inIntent(i, it)).map((it, n) => ({it, n, s:score(it)})).sort((a, b) => b.s - a.s || a.n - b.n).map(x => x.it);
  }
  const why = (i, it) => {
    const f = focusOf(it).map(lower);
    let s = 'Gives evidence of ' + joinAnd(f) + '.';
    if (kindOf(it) === kinds.reason) s += ' Learners explain their thinking, not only the answer.';
    else if (it.why && i.purpose === 'gaps') s += ' Its wrong answers point to specific misconceptions.';
    return s;
  };
  const limitation = it => it.type === 'True/False' ? 'Learners have a one-in-two chance of guessing, so pair it with another item on the same skill.'
    : it.type === 'Text' ? 'You mark the written response yourself, so it takes longer to score.'
    : it.type === 'Multi-select' ? 'Partial understanding can be hard to see if you only score all-or-nothing.'
    : 'Shows the answer a learner chose, not their working.';

  // Coverage: what the recommended items could cover versus what the selected items actually cover.
  function coverage(i, items, selectedIds) {
    const pool = items.filter(it => inIntent(i, it)), chosen = pool.filter(it => selectedIds.has(it.id));
    const rows = focusAreas(i.goal).map(area => {
      const available = pool.filter(it => focusOf(it).includes(area)).length, picked = chosen.filter(it => focusOf(it).includes(area)).length;
      return {area, available, picked, status:picked ? 'covered' : available ? 'open' : 'none'};
    });
    const dup = {}; chosen.forEach(it => focusOf(it).forEach(f => { const k = f + '|' + it.std + '|' + it.type; dup[k] = (dup[k] || 0) + 1; }));
    const duplicates = Object.entries(dup).filter(([, n]) => n >= 3).map(([k, n]) => { const [area, std] = k.split('|'); return n + ' selected items check ' + lower(area) + ' on ' + std + ' in the same way.'; });
    const rank = purposes[i.purpose].rank, gap = rows.filter(r => r.status === 'open').sort((a, b) => rank.includes(b.area) - rank.includes(a.area))[0] || null;
    const next = gap ? pool.filter(it => !selectedIds.has(it.id) && focusOf(it).includes(gap.area)).sort((a, b) => !!b.why - !!a.why)[0] : null;
    const missingStds = chosen.length ? [...new Set(pool.map(it => it.std))].filter(std => !chosen.some(it => it.std === std)) : [];
    return {rows, chosen, outside:items.filter(it => selectedIds.has(it.id) && !inIntent(i, it)).length, covered:rows.filter(r => r.picked).map(r => r.area), gap, next, duplicates, missingStds, uncoverable:rows.filter(r => r.status === 'none').map(r => r.area)};
  }

  window.capItemIntent = {purposes, stdTitles, topics, goalOf, kindOf, focusOf, dok, points, interpret, objective, context, inIntent, recommend, why, limitation, coverage, lower, joinAnd, subjectName,
    goals:(items, subject, grade) => [...new Set(items.filter(it => (!subject || it.subject === subject) && (!grade || it.grade === grade)).map(goalOf))].sort()};
})();
