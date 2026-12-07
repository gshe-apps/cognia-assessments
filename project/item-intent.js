// Intent engine for the Items screen (7 Dec 2026). Kept apart from the screen so it can later be swapped for a validated
// service and reused by Tests, Test details, Assessments and Results: understand intent, recommend, explain, evaluate,
// identify gaps, improve. Everything here is deterministic keyword and metadata matching on prototype data. It does not
// claim AI analysis, psychometric evidence or validated alignment.
(function () {
  const goalOfStd = {'5.NF.A.1':'Add and subtract fractions','5.NF.A.2':'Add and subtract fractions','5.MD.C.5':'Measure area and volume','5.NBT.B.6':'Divide whole numbers','5.OA.A.1':'Evaluate numerical expressions','4.OA.A.3':'Solve multi-step word problems','4.MD.A.2':'Solve measurement problems','6.EE.A.2':'Evaluate expressions','7.RP.A.3':'Use ratios and proportions','7.EE.B.4':'Solve equations','L.8.1':'Use correct grammar','RI.7.2':'Identify central ideas','L.6.4':'Determine word meaning','6.RP.A.3':'Use ratios and proportions','8.EE.C.7':'Solve equations','6.EE.B.7':'Solve equations','5.MD.A.1':'Solve measurement problems','6.G.A.2':'Measure area and volume','RI.4.2':'Identify central ideas','RI.6.1':'Identify central ideas','L.5.4':'Determine word meaning','L.6.1':'Use correct grammar'};
  const topics = {'Add and subtract fractions':'fractions','Measure area and volume':'area and volume','Divide whole numbers':'division','Evaluate numerical expressions':'numerical expressions','Solve multi-step word problems':'multi-step word problems','Solve measurement problems':'measurement','Evaluate expressions':'expressions','Use ratios and proportions':'ratios and proportions','Solve equations':'equations','Use correct grammar':'grammar','Identify central ideas':'central ideas','Determine word meaning':'word meaning'};
  const verbs = {'Add and subtract fractions':'add and subtract fractions with unlike denominators','Measure area and volume':'work out area and volume','Divide whole numbers':'divide whole numbers','Evaluate numerical expressions':'evaluate numerical expressions','Solve multi-step word problems':'solve multi-step word problems','Solve measurement problems':'solve measurement problems','Evaluate expressions':'evaluate expressions','Use ratios and proportions':'use ratios and proportions','Solve equations':'solve equations','Use correct grammar':'use correct grammar','Identify central ideas':'identify the central idea of a text','Determine word meaning':'work out the meaning of unfamiliar words'};
  const stdTitles = {'5.NF.A.1':'Add and subtract fractions with unlike denominators','5.NF.A.2':'Solve word problems involving addition and subtraction of fractions','5.MD.C.5':'Relate volume to multiplication and addition','5.NBT.B.6':'Find whole-number quotients with up to four-digit dividends','5.OA.A.1':'Use parentheses, brackets or braces in numerical expressions','4.OA.A.3':'Solve multistep word problems with whole numbers','4.MD.A.2':'Solve word problems involving measurement','6.EE.A.2':'Write, read and evaluate expressions with variables','7.RP.A.3':'Use proportional relationships to solve multistep problems','7.EE.B.4':'Solve word problems using equations and inequalities','L.8.1':'Demonstrate command of standard English grammar','RI.7.2':'Determine central ideas of a text and how they develop','L.6.4':'Determine the meaning of unknown words and phrases'};
  // Assessment focus areas per learning goal. Where a goal has no catalogue, the focus areas are kinds of evidence from DOK and item type.
  const focusCatalogue = {'Add and subtract fractions':['Creating equivalent fractions','Comparing fractions','Finding common denominators','Adding and subtracting unlike fractions','Applying fractions in context','Identifying misconceptions']};
  const canDo = {'Finding common denominators':'find a common denominator','Creating equivalent fractions':'create equivalent fractions','Comparing fractions':'compare and order fractions','Adding and subtracting unlike fractions':'add and subtract fractions with unlike denominators','Applying fractions in context':'apply fractions in a real situation','Identifying misconceptions':'identify and explain a common error','Recall and procedure':'carry out the method accurately','Application in context':'apply it in a real situation','Reasoning and explanation':'explain their thinking'};
  const kinds = {recall:'Recall and procedure', apply:'Application in context', reason:'Reasoning and explanation'};
  const purposes = {
    understand:{label:'Check understanding', example:'Check understanding of a concept', testExample:'Evaluate conceptual understanding', aim:'can', rank:['Recall and procedure','Application in context'], need:['Creating equivalent fractions','Finding common denominators','Adding and subtracting unlike fractions','Identifying misconceptions','Recall and procedure','Application in context']},
    gaps:{label:'Identify learning gaps', example:'Identify learning gaps', testExample:'Identify learning gaps', aim:'can', tail:', and where they go wrong', rank:['Identifying misconceptions','Reasoning and explanation'], need:null},
    ready:{label:'Assess readiness', example:'Assess readiness for the next topic', testExample:'Check readiness for the next topic', aim:'are ready to move on from being able to', rank:[], need:['Creating equivalent fractions','Comparing fractions','Finding common denominators','Applying fractions in context','Identifying misconceptions','Recall and procedure','Application in context','Reasoning and explanation']},
    solve:{label:'Evaluate problem-solving', example:'Evaluate problem-solving skills', testExample:'Assess application of knowledge', aim:'can apply what they know to', tail:' in unfamiliar problems', rank:['Applying fractions in context','Application in context','Reasoning and explanation'], need:['Adding and subtracting unlike fractions','Applying fractions in context','Identifying misconceptions','Application in context','Reasoning and explanation']},
  };
  const goalKeys = [[/fraction|denominator|numerator/,'Add and subtract fractions'],[/area|volume/,'Measure area and volume'],[/divid|division|quotient|sharing/,'Divide whole numbers'],[/order of operations|numerical expression|bracket|parenthes/,'Evaluate numerical expressions'],[/ratio|percent|proportion|discount/,'Use ratios and proportions'],[/equation|solve for/,'Solve equations'],[/expression|variable/,'Evaluate expressions'],[/measure|speed|distance/,'Solve measurement problems'],[/word problem|multi-?step/,'Solve multi-step word problems'],[/grammar|agreement|sentence/,'Use correct grammar'],[/main idea|central idea|summar|comprehension/,'Identify central ideas'],[/vocabular|word meaning|meaning of|unknown word/,'Determine word meaning']];

  const dok = it => Number(String(it.req || '').match(/depth of knowledge\s+(\d+)/i)?.[1] || window.capItemQuality?.dokOf?.(it) || 1);
  const points = it => Number(String(it.req || '').match(/(\d+) points?/i)?.[1] || 1);
  const goalOf = it => goalOfStd[it.std] || it.std;
  const kindOf = it => it.type === 'Text' || dok(it) >= 3 ? kinds.reason : dok(it) >= 2 ? kinds.apply : kinds.recall;
  const focusOf = it => Array.isArray(it.skills) && it.skills.length ? it.skills : [kindOf(it)];
  const focusAreas = goal => focusCatalogue[goal] || Object.values(kinds);
  // The focus areas an intent needs: the goal's areas, narrowed by what the educator wants to find out.
  const focusFor = i => { const need = purposes[i.purpose]?.need; return focusAreas(i.goal).filter(a => !need || need.includes(a)); };
  const lower = x => x.charAt(0).toLowerCase() + x.slice(1);
  const joinAnd = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  const subjectName = s => ({Maths:'Mathematics', ELA:'English language arts'}[s] || s);

  // Reads a typed question. Returns what it found and what it could not tell, so the screen can ask instead of assuming.
  function interpret(text, items) {
    const t = String(text || '').toLowerCase();
    const grade = (t.match(/grade\s*(\d{1,2})|(\d{1,2})(?:st|nd|rd|th)[ -]grade/) || []).slice(1).find(Boolean) || '';
    const hit = goalKeys.find(([re, goal]) => re.test(t) && items.some(it => goalOf(it) === goal));
    const purpose = /gap|struggl|misconception|difficult|mistake|go wrong/.test(t) ? 'gaps' : /ready|readiness|progress|move on|next topic|master|well enough/.test(t) ? 'ready' : /problem.solving|solve problems|apply|application|real|practical|context|everyday|word problem|unfamiliar/.test(t) ? 'solve' : 'understand';
    // Subject and grade are read even without a topic, so the screens can set their Grade and Subject filters.
    const subject = /\b(maths?|mathematics|numeracy)\b/.test(t) ? 'Maths' : /\b(english|ela|reading|writing|language arts|literacy)\b/.test(t) ? 'ELA' : '';
    if (!hit) { const known = grade && items.some(it => it.grade === grade && (!subject || it.subject === subject));
      return {text, goal:'', subject, grade:known ? grade : '', purpose, askedGrade:grade && !known ? grade : '', missing:['goal']}; }
    const inGoal = items.filter(it => goalOf(it) === hit[1]);
    const gradeKnown = grade && inGoal.some(it => it.grade === grade);
    return {text, goal:hit[1], subject:inGoal[0].subject, grade:gradeKnown ? grade : '', purpose, askedGrade:grade && !gradeKnown ? grade : '', missing:gradeKnown ? [] : ['grade']};
  }
  const objective = i => { if (!i.goal) return ''; const who = i.grade ? 'Grade ' + i.grade + ' learners' : 'my learners', topic = topics[i.goal] || lower(i.goal);
    return {understand:'Understand whether ' + who + ' can ' + verbs[i.goal] + '.', gaps:'Find where ' + who + ' struggle to ' + verbs[i.goal] + ', and why.', ready:'Determine whether ' + who + ' are secure enough in ' + topic + ' to move on to the next topic.', solve:'Determine whether ' + who + ' can apply ' + topic + ' in unfamiliar problems.'}[i.purpose] || ''; };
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
    const rows = focusFor(i).map(area => {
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

  // Tests: tag each question with focus areas from its wording and format (prototype rule), then judge the test as a whole.
  const fractionRe = /\d+\s*\/\s*(\d+)/g;
  function tagQuestion(q, goal) {
    if (Array.isArray(q.skills) && q.skills.length) return q.skills;
    const t = String(q.stem || ''), words = t.split(/\s+/).length, type = q.type || '';
    const reason = /extended|text/i.test(type) && Number(q.marks || 1) > 1 || /explain|a learner says|is (he|she) right/i.test(t);
    if (!focusCatalogue[goal]) return [reason ? kinds.reason : words >= 15 ? kinds.apply : kinds.recall];
    const dens = [...t.matchAll(fractionRe)].map(m => m[1]), unlike = new Set(dens).size > 1, tags = [];
    if (!dens.length && !/fraction/i.test(t)) return [reason ? kinds.reason : words >= 15 ? kinds.apply : kinds.recall];
    if (/explain the error|a learner says|is (he|she) right|mistake/i.test(t)) tags.push('Identifying misconceptions');
    if (/equivalent|__\/|_+\/|rewrite|simplest form|simplif/i.test(t)) tags.push('Creating equivalent fractions');
    if (/greater|larger|smaller|smallest|largest|compare|order|more pizza|less than|more than/i.test(t)) tags.push('Comparing fractions');
    if (/common denominator/i.test(t) || unlike && /[+−-]|altogether|left|difference|how much more|how far|full/i.test(t)) tags.push('Finding common denominators');
    if (unlike && /[+−]|\s-\s|altogether|left|difference|how much more|how far|added|another|used/i.test(t)) tags.push('Adding and subtracting unlike fractions');
    if (words >= 12 && dens.length && /[a-z]{4,}/i.test(t) && !/^(what is|find|complete|rewrite|which fraction)/i.test(t)) tags.push('Applying fractions in context');
    return tags.length ? [...new Set(tags)] : [kinds.recall];
  }
  const testAsItem = test => ({grade:String(test.grade || ''), subject:/english/i.test(test.subject || '') ? 'ELA' : 'Maths', std:test.standard || ''});
  const formatName = q => ({'Text entry':'short answer', 'Extended text':'extended response'}[q.type] || String(q.type || 'item').toLowerCase());
  const dokNames = {1:'recall and reproduction', 2:'skills and concepts', 3:'strategic thinking', 4:'extended thinking'};
  function evaluateTest(i, test) {
    const qs = test.questions || test.items || [], areas = focusFor(i);
    const tags = qs.map(q => tagQuestion(q, i.goal));
    const onTopic = goalOfStd[test.standard] === i.goal || (!!focusCatalogue[i.goal] && tags.filter(t => t.some(a => focusCatalogue[i.goal].includes(a))).length >= 2);
    const sameSubject = !i.subject || testAsItem(test).subject === i.subject, gradeMatch = !i.grade || String(test.grade) === i.grade;
    const rows = areas.map(area => { const n = onTopic ? tags.filter(t => t.includes(area)).length : 0; return {area, n, status:n >= 2 ? 'covered' : n === 1 ? 'limited' : 'none'}; });
    const covered = rows.filter(r => r.n), missing = rows.filter(r => !r.n), limited = rows.filter(r => r.status === 'limited');
    const fit = !onTopic || !sameSubject || !covered.length ? 'none' : !missing.length && !limited.length ? 'strong' : !missing.length ? 'usable' : 'partial';
    const formats = {}; qs.forEach(q => { const f = formatName(q); formats[f] = (formats[f] || 0) + 1; });
    const marks = qs.reduce((n, q) => n + Number(q.marks || 1), 0);
    const measures = covered.length ? 'Establishes whether learners can ' + joinAnd(covered.slice(0, 3).map(r => canDo[r.area] || lower(r.area))) + '.' : (test.description || '');
    const why = fit === 'none' ? '' : 'Covers ' + covered.length + ' of the ' + rows.length + ' focus areas in your intent' + (covered.length ? ', including ' + joinAnd(covered.slice(0, 2).map(r => lower(r.area))) : '') + '.' + (gradeMatch ? '' : ' Written for Grade ' + test.grade + '.');
    const gap = missing.length ? 'Doesn’t assess whether learners can ' + (canDo[missing[0].area] || lower(missing[0].area)) + (missing.length > 1 ? ' (and ' + (missing.length - 1) + ' more focus area' + (missing.length > 2 ? 's' : '') + ')' : '') + '.' : limited.length ? 'Only one item on ' + lower(limited[0].area) + ', so it can’t confirm mastery there.' : '';
    const verdict = {strong:['Ready to use as it is', 'Every focus area has at least two items.'], usable:['Usable, with limited evidence in places', 'Every focus area is covered, but ' + limited.length + (limited.length === 1 ? ' rests' : ' rest') + ' on a single item.'], partial:['Covers part of your intent', 'Adapt it or add items for the ' + missing.length + ' missing focus area' + (missing.length === 1 ? '' : 's') + '.'], none:['Not a match for this intent', 'It assesses a different topic or subject.']}[fit];
    return {test, rows, fit, onTopic, gradeMatch, covered:covered.map(r => r.area), missing:missing.map(r => r.area), limited:limited.map(r => r.area), measures, why, gap, verdict,
      formats:Object.entries(formats).map(([f, n]) => n + ' ' + f).join(', '), questions:qs.length, marks,
      difficulty:test.dok ? 'DOK ' + test.dok + ', ' + (dokNames[test.dok] || '') : '', score:(fit === 'none' ? 0 : 100) + rows.reduce((n, r) => n + Math.min(r.n, 2), 0) * 4 + (gradeMatch ? 3 : 0)};
  }
  function rankTests(i, tests) {
    const evaluated = tests.map(t => evaluateTest(i, t)), matches = evaluated.filter(e => e.fit !== 'none').sort((a, b) => b.score - a.score);
    const anyStrong = matches.some(e => e.fit === 'strong' && e.gradeMatch);
    const found = [...new Set(matches.flatMap(e => e.covered))], unmet = focusFor(i).filter(a => !found.includes(a));
    return {matches, anyStrong, found, unmet,
      summary:!matches.length ? 'No existing test assesses ' + (topics[i.goal] || 'this topic') + (i.grade ? ' for Grade ' + i.grade : '') + ' yet.'
        : anyStrong ? '' : 'We found tests that assess ' + joinAnd(found.slice(0, 3).map(lower)) + (unmet.length ? ', but none that directly assess whether learners can ' + joinAnd(unmet.map(a => canDo[a] || lower(a))) + '.' : ', but none covers every focus area with enough evidence on its own.')};
  }

  // One example intent for both screens: it names the subject and grade, which the screens read to set their filters.
  const placeholder = 'For example: Grade 5 maths, do my learners understand equivalent fractions?';
  window.capItemIntent = {placeholder, focusFor, canDo, tagQuestion, testAsItem, evaluateTest, rankTests, purposes, stdTitles, topics, goalOf, kindOf, focusOf, dok, points, interpret, objective, context, inIntent, recommend, why, limitation, coverage, lower, joinAnd, subjectName,
    goals:(items, subject, grade) => [...new Set(items.filter(it => (!subject || it.subject === subject) && (!grade || it.grade === grade)).map(goalOf))].sort()};
})();
