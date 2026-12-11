/* 9 Dec 2026: CAP Workflow 01, Review results and identify learning needs (with additional performance intelligence).
   Builds on the assessment results page (CAP-T13 ?calendarEvent=…) for marked results:
   - Assessment results: Summary (figures, prioritised next steps, Standard performance, score curve), Standards, Learners.
   - Class performance (&insight=support|evidence|extend[&skill=…]): one shared gap, its learners and the item evidence.
   - Learner performance (&learner=…): one learner's results by Standard, item evidence, proficiency, gaps and missing evidence.
   Analysis is by Standard and skill, never the overall score alone. Unscored responses (null) are never treated as gaps.
   Statuses per skill: Needs support, Insufficient evidence, Proficiency demonstrated. Potentially underchallenged is a
   derived insight for the assessment, not a status. Every follow-up opens Test setup pre-filled for the educator to confirm.
   ILLUSTRATIVE thresholds until the business rules are confirmed (RULES below). */
(function () {
 const params = new URLSearchParams(location.search);
 const RULES = {support:60, minMarks:3, ucAverage:85, ucDok1:.6, ucFull:100};
 const BENCHMARK = 50;
 const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
 const cal = () => window.capOverviewCalendar || {};
 const lower = s => String(s).charAt(0).toLowerCase() + String(s).slice(1);
 const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
 const word = n => WORDS[n] || String(n);
 const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
 // Sample skills for results without item-level metadata: the first 40% of items assess the foundation skill.
 const SKILLS = {
  Fractions:{base:'Equivalent fractions', target:'Adding unlike fractions', items:['Recognise equivalent fractions','Rename a fraction','Find a common denominator','Add unlike fractions','Explain a fraction strategy'], patterns:['Picks a fraction with the same numerator','Multiplies only the numerator','Uses an incorrect common multiple','Adds the denominators','Describes steps without reasons']},
  Ratios:{base:'Simplifying ratios', target:'Unit rates and ratio tables', items:['Simplify a ratio','Write an equivalent ratio','Find a unit rate','Complete a ratio table','Compare two rates'], patterns:['Divides only one term','Adds the same amount to both terms','Divides the wrong way round','Uses additive steps in the table','Compares totals, not rates']},
  Algebra:{base:'Evaluating expressions', target:'Solving equations', items:['Combine like terms','Substitute a value','Solve a one-step equation','Solve a two-step equation','Write an equation from a story'], patterns:['Adds unlike terms','Substitutes into the wrong term','Uses the wrong inverse operation','Divides before subtracting','Reverses the relationship']},
  Geometry:{base:'Measuring by counting units', target:'Applying the volume formula', items:['Count unit cubes','Identify the unit','Use length × width × height','Find a missing dimension','Solve a composite problem'], patterns:['Counts only the visible faces','Uses square units','Adds the dimensions','Multiplies instead of dividing','Treats a composite solid as one prism']},
  Data:{base:'Reading graphs', target:'Interpreting data displays', items:['Read a value','Read a scale','Compare two groups','Find the spread','Justify a conclusion'], patterns:['Misreads the scale','Counts grid lines, not values','Compares single values','Confuses range and mean','Claims more than the data shows']},
  Science:{base:'Key vocabulary', target:'Explaining processes', items:['Match a term','Identify a variable','Describe a process','Explain a cause','Use a model to predict'], patterns:['Confuses related terms','Mixes up cause and effect','Lists steps out of order','Gives an effect, not a cause','Ignores the model']}
 };
 const allMeta = () => [...(cal().overviewResults || []), ...(cal().historyResults || [])];
 const meta = id => allMeta().find(r => r.id === id);
 const skillOfTitle = t => /fraction/i.test(t) ? 'Fractions' : /ratio|rate|percent/i.test(t) ? 'Ratios' : /algebra|expression|equation|pattern/i.test(t) ? 'Algebra' : /volume|area|geometry|shape/i.test(t) ? 'Geometry' : /data|graph|plot/i.test(t) ? 'Data' : /science|matter|force|weather|climate|ecosystem|cell/i.test(t) ? 'Science' : 'Fractions';
 const sampleSkills = (m, title) => SKILLS[m?.skill] || SKILLS[/science/i.test(m?.skill || '') ? 'Science' : skillOfTitle(title)];
 const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
 const STATUS = {
  support:{label:'Needs support', badge:'badge-destructive'},
  evidence:{label:'Insufficient evidence', badge:'badge-warning'},
  extend:{label:'Proficiency demonstrated', badge:'badge-success'}
 };
 const badge = g => `<span class="badge ${STATUS[g].badge}">${STATUS[g].label}</span>`;
 const ucBadge = '<span class="badge badge-info">Potentially underchallenged</span>';
 const difficultyOf = correct => correct == null ? 'Not available' : correct >= 80 ? 'Easier' : correct >= 50 ? 'Moderate' : 'Harder';

 function model(e = cal().event) {
  if (!e || !Array.isArray(e.scores) || !e.scores.length || !e.questions?.length || !e.scores.every(r => typeof r[0] === 'string' && Array.isArray(r[1]))) return null;
  const m = meta(e.id), s = sampleSkills(m, e.title), n = e.questions.length, explicit = e.questions.every(q => q.skill);
  const b = Math.max(1, Math.floor(n * .4)), stdOf = m?.standard || e.standard || 'Standard not recorded';
  const items = e.questions.map((q, k) => explicit
   ? {k, name:q.name || q.stem, std:q.std, skill:q.skill, dok:q.dok, marks:q.marks || 1, pattern:q.pattern || ''}
   : {k, name:n === 5 ? s.items[k] : String(q.stem || 'Item ' + (k + 1)).replace(/\s+/g, ' ').slice(0, 60), std:stdOf, skill:k < b && n > 1 ? s.base : s.target,
      dok:k < b ? 1 : k === n - 1 && n >= 4 ? 3 : 2, marks:q.marks || 2, pattern:s.patterns[Math.min(k, 4)]});
  const skills = [];
  items.forEach(i => { let sk = skills.find(x => x.name === i.skill); if (!sk) skills.push(sk = {key:slug(i.skill), name:i.skill, std:i.std, idx:[], marks:0}); sk.idx.push(i.k); sk.marks += i.marks; });
  const targetName = e.insight?.target || (explicit ? skills[skills.length - 1].name : s.target);
  const target = skills.find(x => x.name === targetName) || skills[skills.length - 1];
  const learners = e.scores.map(([name, row]) => {
   const scored = row.map(v => v != null);
   const points = row.reduce((t, v) => t + (v ?? 0), 0), scoredMax = items.reduce((t, i) => t + (scored[i.k] ? i.marks : 0), 0);
   const by = {};
   skills.forEach(sk => {
    const max = sk.idx.reduce((t, k) => t + (scored[k] ? items[k].marks : 0), 0), pts = sk.idx.reduce((t, k) => t + (row[k] ?? 0), 0);
    const pct = max ? Math.round(pts / max * 100) : null;
    const status = max < Math.min(RULES.minMarks, sk.marks) ? 'evidence' : pct < RULES.support ? 'support' : 'extend';
    by[sk.key] = {pts, max, pct, status, scoredItems:sk.idx.filter(k => scored[k]).length};
   });
   const statuses = Object.values(by).map(x => x.status);
   const group = statuses.includes('support') ? 'support' : statuses.includes('evidence') ? 'evidence' : 'extend';
   return {name, row, scored, points, scoredMax, pct:scoredMax ? Math.round(points / scoredMax * 100) : 0, by, group, unscored:scored.filter(x => !x).length};
  });
  items.forEach(i => { const sc = learners.filter(l => l.scored[i.k]); i.scoredN = sc.length; i.correct = sc.length ? Math.round(sc.filter(l => l.row[i.k] >= i.marks).length / sc.length * 100) : null; i.difficulty = difficultyOf(i.correct); });
  const classPct = Math.round(learners.reduce((t, l) => t + l.pct, 0) / learners.length);
  const M = {e, m, items, skills, target, learners, classPct, title:m?.title || e.title, cls:e.classLabel || m?.cls || '', std:stdOf, grade:e.grade,
   subject:e.subject || (/science/i.test(m?.skill || '') ? 'Science' : 'Mathematics'), date:m?.date || '', illustrative:Boolean(e.illustrative)};
  M.standards = [...new Set(skills.map(x => x.std))];
  M.skill = key => skills.find(x => x.key === key);
  M.inSkill = (status, key) => learners.filter(l => l.by[key]?.status === status);
  M.proficient = learners.filter(l => l.group === 'extend');
  // Potentially underchallenged: high results AND a Test that is mostly DOK 1 with no DOK 3 AND a Standard where deeper reasoning is relevant.
  const dok = [1, 2, 3].map(d => items.filter(i => i.dok === d).length / items.length);
  const diff = ['Easier', 'Moderate', 'Harder'].map(d => items.filter(i => i.difficulty === d).length / items.length);
  M.mix = {dok, diff};
  const ucLearners = M.proficient.filter(l => l.pct >= RULES.ucFull && !l.unscored);
  M.uc = e.depth && classPct >= RULES.ucAverage && dok[0] >= RULES.ucDok1 && dok[2] === 0 && ucLearners.length ? {learners:ucLearners, depth:e.depth} : null;
  // History: this class's earlier results on the same Standard, where available.
  const earlier = allMeta().filter(r => r.id !== e.id && r.cls === M.cls && M.standards.includes(r.standard));
  M.history = earlier.length ? earlier : null;
  return M;
 }

 const url = extra => { const q = new URLSearchParams({calendarEvent:params.get('calendarEvent')}); Object.entries(extra || {}).forEach(([k, v]) => v != null && q.set(k, v)); return 'CAP-T13-Results.dc.html?' + q.toString(); };
 const bar = (pct, label) => `<div class="ri-bar"><div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label)}: ${pct}%"><div class="progress-indicator" style="--value:${pct}%"></div></div><span class="text-body-small font-semibold">${pct}%</span></div>`;
 const pctList = arr => arr.map((v, i) => `${Math.round(v * 100)}% DOK ${i + 1}`).join(', ');
 const gapOf = (M, sk) => sk === M.target && M.e.insight?.gap ? M.e.insight.gap : lower(sk.name);
 const canOf = (M, sk) => sk === M.target && M.e.insight?.can ? M.e.insight.can : 'demonstrate ' + lower(sk.name);
 // Items where the affected learners share an error: fewer than 60% of those scored got full marks.
 const shared = (M, sk, list) => sk.idx.map(k => M.items[k]).map(i => { const sc = list.filter(l => l.scored[i.k]); const miss = sc.filter(l => l.row[i.k] < i.marks).length;
  return {...i, affected:sc.length, miss, affectedCorrect:sc.length ? Math.round((sc.length - miss) / sc.length * 100) : null, sharedError:sc.length && miss / sc.length > .4}; });

 // ---------- Follow-up into Test setup (the educator reviews and confirms there; nothing is assigned here) ----------
 function followUp(M, g, key, names) {
  const sk = M.skill(key) || M.target, n = names.length, one = n === 1;
  const who = one ? names[0] : `the ${word(n)} identified Grade ${M.grade} learners`;
  const text = {support:`Determine whether ${who} can ${canOf(M, sk)} after targeted instruction (${sk.std}).`,
   evidence:`Collect additional evidence to establish whether ${who} understand${one ? 's' : ''} ${lower(sk.name)} (${sk.std}).`,
   extend:`Determine whether ${who} can apply ${lower(M.target.name)} to more complex, multi-step problems that require deeper reasoning (${M.target.std}).`}[g];
  const why = {support:`Shared gap: ${gapOf(M, sk)}.`,
   evidence:`Not enough scored evidence on ${lower(sk.name)} yet. Unscored responses are not treated as gaps.`,
   extend:M.uc ? `May be underchallenged: ${pctList(M.mix.dok)}, so the Test mainly assessed routine procedures.` : 'Proficiency demonstrated on every skill assessed.'}[g];
  const aim = {support:'Teach the skill again, then reassess it with DOK 1 and 2 items.', evidence:'Collect more evidence with short DOK 1 and 2 items.', extend:'Assess deeper reasoning with DOK 3 items.'}[g];
  const record = {text, groupLabel:(one ? names[0] : n + ' learners') + ', ' + (g === 'extend' && M.uc ? 'potentially underchallenged' : lower(STATUS[g].label)), cause:g, causeLabel:STATUS[g].label, why, aim,
   dok:{support:2, evidence:1, extend:3}[g], purpose:g === 'extend' ? 'solve' : 'understand', grade:M.grade, subject:M.subject, standard:sk.std, standards:g === 'extend' ? M.standards : [sk.std],
   gaps:g === 'support' ? [gapOf(M, sk)] : [], cls:M.cls, learners:names, sourceId:M.e.id, sourceTitle:M.title,
   sourcePct:Math.round(M.learners.filter(l => names.includes(l.name)).reduce((t, l) => t + l.pct, 0) / Math.max(1, n)), seenItems:M.e.questions.map(q => q.id), createdAt:new Date().toISOString()};
  try { localStorage.setItem('capFollowUpV1', JSON.stringify(record)); } catch {}
  location.assign('CAP-T04-Setup.dc.html?' + new URLSearchParams({create:'scratch', title:'Follow-up: ' + M.title, subject:M.subject, grade:M.grade, followup:'1'}).toString());
 }

 // ---------- Assessment results ----------
 function curve(M) {
  const W = 800, H = 220, l = 44, r = 12, t = 12, b = 20, pw = W - l - r, ph = H - t - b;
  const pts = M.learners.slice().sort((a, c) => a.pct - c.pct);
  const x = i => (l + (pts.length === 1 ? pw / 2 : i / (pts.length - 1) * pw)).toFixed(1), y = v => (t + ph * (1 - v / 100)).toFixed(1);
  const grid = [0, 25, 50, 75, 100].map(v => `<line class="rh-perf-grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="rh-perf-axis" x="${l - 8}" y="${y(v)}" dy="4" text-anchor="end">${v}%</text>`).join('');
  const count = g => M.learners.filter(p => p.group === g).length;
  return `<svg class="ri-curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="${pts.length} learner scores from ${pts[0].pct}% to ${pts[pts.length - 1].pct}%, lowest to highest. ${count('support')} need support in at least one skill, ${count('evidence')} have insufficient evidence, ${count('extend')} demonstrated proficiency.">
   ${grid}<line class="rh-perf-bench" x1="${l}" x2="${W - r}" y1="${y(BENCHMARK)}" y2="${y(BENCHMARK)}"/>
   <polyline class="ri-curve-line" points="${pts.map((p, i) => x(i) + ',' + y(p.pct)).join(' ')}"/>
   ${pts.map((p, i) => `<circle class="ri-dot is-${p.group}" cx="${x(i)}" cy="${y(p.pct)}" r="5"><title>${esc(p.name)}: ${p.pct}%, ${lower(STATUS[p.group].label)}</title></circle>`).join('')}
  </svg>`;
 }
 const tile = (label, value, sub) => `<div class="card"><div class="card-content ri-tile"><p class="text-body-small text-muted-foreground">${label}</p><p class="text-heading font-semibold">${value}</p>${sub ? `<p class="text-body-small text-muted-foreground">${sub}</p>` : ''}</div></div>`;
 function ucInsight(M, withAction) {
  if (!M.uc) return '';
  const hist = M.history ? ` Earlier result on this Standard: ${M.history.map(r => `${esc(r.title)}, ${r.pct}% (${esc(r.date)})`).join('; ')}, so the rise may reflect real growth or a less demanding Test.` : '';
  return `<div class="alert alert-info ri-uc" role="note"><div class="alert-title">Learners may be underchallenged</div><div class="alert-description ri-section">
   <p>Most learners performed well, but the Test primarily assessed routine procedures. Further evidence may be needed to establish whether learners can apply their understanding to more complex problems.</p>
   <ul class="ri-reasons text-body-small"><li>Class average ${M.classPct}%; ${plural(M.uc.learners.length, 'learner')} scored full marks.</li><li>Depth of knowledge: ${pctList(M.mix.dok)}.</li>
    <li>Item difficulty, from responses (a separate measure): ${Math.round(M.mix.diff[0] * 100)}% easier, ${Math.round(M.mix.diff[1] * 100)}% moderate, ${Math.round(M.mix.diff[2] * 100)}% harder.</li><li>${esc(M.uc.depth)}${hist}</li></ul>
   <p class="text-body-small">High scores or low DOK coverage alone do not show that a Test was too easy, and not every high-performing learner needs another assessment.</p>
   ${withAction ? `<div><a class="btn btn-outline" href="${esc(url({insight:'extend'}))}">Explore enrichment</a></div>` : ''}
  </div></div>`;
 }
 function steps(M) {
  const cards = [];
  M.skills.map(sk => ({sk, list:M.inSkill('support', sk.key)})).filter(x => x.list.length).sort((a, c) => c.list.length - a.list.length).forEach(({sk, list}) => {
   const top = shared(M, sk, list).filter(i => i.sharedError).sort((a, c) => c.miss - a.miss)[0];
   cards.push({g:'support', key:sk.key, n:list.length, title:sk.name, std:sk.std, desc:`Shared gap: ${gapOf(M, sk)}.${top ? ` Most common error: ${lower(top.pattern)}.` : ''} Review the affected learners.`, action:'View support', primary:true});
  });
  M.skills.map(sk => ({sk, list:M.inSkill('evidence', sk.key)})).filter(x => x.list.length).forEach(({sk, list}) =>
   cards.push({g:'evidence', key:sk.key, n:list.length, title:'Insufficient evidence for ' + lower(sk.name), std:sk.std, desc:'Too few scored responses on this skill to judge. Collect additional evidence to establish understanding.', action:'Assess understanding'}));
  if (M.proficient.length) cards.push({g:'extend', n:M.proficient.length, title:'Proficiency demonstrated', std:M.standards.join(', '), desc:'Continue instruction. No further assessment is needed by default; explore enrichment where appropriate.', action:'Explore enrichment', secondary:true});
  return cards.map(c => `<li class="card ri-step"><div class="card-content ri-step-body">
    <span class="ri-step-badge"><span class="badge ${STATUS[c.g].badge}">${plural(c.n, 'learner')} · ${STATUS[c.g].label}</span>${c.g === 'extend' && M.uc ? ' ' + ucBadge : ''}</span>
    <h3 class="text-body-base font-semibold">${esc(c.title)}</h3>
    <p class="text-body-small text-muted-foreground">${esc(c.std)}. ${esc(c.desc)}</p>
    <a class="btn ${c.primary ? '' : c.secondary ? 'btn-ghost' : 'btn-outline'} ri-step-action" href="${esc(url({insight:c.g, skill:c.key}))}">${c.action}</a>
   </div></li>`).join('');
 }
 function stdTable(M) {
  const rows = M.skills.map(sk => {
   const sc = M.learners.filter(l => l.by[sk.key].max), pct = sc.length ? Math.round(sc.reduce((t, l) => t + l.by[sk.key].pct, 0) / sc.length) : 0;
   const n = g => M.inSkill(g, sk.key).length;
   return `<tr><td><span class="font-semibold">${esc(sk.std)}</span><br><span class="text-muted-foreground">${esc(sk.name)}</span></td><td>Items ${sk.idx.map(k => k + 1).join(', ')}</td><td>DOK ${[...new Set(sk.idx.map(k => M.items[k].dok))].join(', ')}</td><td>${bar(pct, sk.name + ' class performance')}</td><td class="num">${n('support')}</td><td class="num">${n('evidence')}</td><td class="num">${n('extend')}</td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="table"><caption class="sr-only">Standard performance</caption><thead><tr><th>Standard and skill</th><th>Evidence</th><th>DOK</th><th>Class performance</th><th class="num">Needs support</th><th class="num">Insufficient evidence</th><th class="num">Proficiency demonstrated</th></tr></thead><tbody>${rows}</tbody></table></div>`;
 }
 const note = M => `<p class="text-body-small text-muted-foreground">${M.illustrative ? 'Illustrative data. ' : 'Sample data. '}Prototype thresholds, to be confirmed: needs support under ${RULES.support}% of a skill's scored marks; at least ${RULES.minMarks} scored marks before a judgement; potentially underchallenged when the class averages ${RULES.ucAverage}% or more on a Test that is mostly DOK 1 with no DOK 3, and deeper reasoning is relevant to the Standard. Unscored responses are never counted as gaps.</p>`;
 function summary(M) {
  const anySupport = M.learners.filter(l => Object.values(l.by).some(x => x.status === 'support')).length;
  const anyEvidence = M.learners.filter(l => Object.values(l.by).some(x => x.status === 'evidence')).length;
  return `<div class="ri-tiles ri-tiles-4">${tile('Class average', M.classPct + '%', 'Scored responses only')}${tile('Learners assessed', M.learners.length, esc(M.cls))}${tile('Need support', anySupport, 'In at least one skill')}${tile('Insufficient evidence', anyEvidence, 'More evidence needed')}</div>
   <section class="ri-section" aria-labelledby="ri-next-title"><div><h2 class="text-body-base font-semibold" id="ri-next-title">Recommended next steps</h2><p class="text-body-small text-muted-foreground">Prioritised from scored evidence: support first, then missing evidence. Enrichment is optional.</p></div>
    <ul class="ri-steps" role="list">${steps(M)}</ul>${ucInsight(M, true)}</section>
   <section class="card" aria-labelledby="ri-sp-title"><div class="card-content ri-section"><h2 class="text-body-base font-semibold" id="ri-sp-title">Standard performance</h2>${stdTable(M)}</div></section>
   <section class="card" aria-labelledby="ri-curve-title"><div class="card-content ri-section">
    <div class="ri-head"><div><h2 class="text-body-base font-semibold" id="ri-curve-title">Scores, lowest to highest</h2><p class="text-body-small text-muted-foreground">Each point is a learner; the dashed line is the ${BENCHMARK}% benchmark. Colour shows each learner's status across skills.</p></div>
     <p class="text-body-small ri-key">${['support', 'evidence', 'extend'].map(g => `<span class="ri-swatch is-${g}" aria-hidden="true"></span>${STATUS[g].label}`).join('')}</p></div>
    ${curve(M)}
   </div></section>${note(M)}`;
 }
 function itemTable(M, items, opts = {}) {
  const head = `<th>Item</th>${opts.std ? '<th>Standard</th>' : ''}<th class="num">DOK</th>${opts.difficulty ? '<th>Difficulty</th>' : ''}<th class="num">${opts.markCol ? 'Marks' : 'Class correct'}</th>${opts.affected ? '<th class="num">Affected learners correct</th>' : ''}<th>Common incorrect response</th>`;
  return `<div class="table-wrap"><table class="table"><caption class="sr-only">${esc(opts.caption || 'Items')}</caption><thead><tr>${head}</tr></thead><tbody>
   ${items.map(i => `<tr><td>${i.k + 1}. ${esc(i.name)}</td>${opts.std ? `<td>${esc(i.std)}</td>` : ''}<td class="num">${i.dok}</td>${opts.difficulty ? `<td>${i.difficulty}</td>` : ''}<td class="num">${opts.markCol ? i.mark : i.correct == null ? '—' : i.correct + '%'}</td>${opts.affected ? `<td class="num">${i.affectedCorrect == null ? 'Not scored' : i.affectedCorrect + '%'}</td>` : ''}<td>${esc(i.show ?? i.pattern)}</td></tr>`).join('')}</tbody></table></div>`;
 }
 function mixRow(label, values, names) {
  return `<div class="ri-prof"><span class="text-body-small font-semibold">${label}</span>${values.map((v, i) => `<div class="ri-mix"><span class="text-body-small">${names[i]}</span>${bar(Math.round(v * 100), label + ', ' + names[i])}</div>`).join('')}</div>`;
 }
 function standards(M) {
  return `<section class="card" aria-labelledby="ri-std-title"><div class="card-content ri-section">
    <div><h2 class="text-body-base font-semibold" id="ri-std-title">Standard performance</h2><p class="text-body-small text-muted-foreground">Analysed by Standard and skill, from scored responses only.</p></div>${stdTable(M)}</div></section>
   <section class="card" aria-labelledby="ri-depth-title"><div class="card-content ri-section">
    <div><h2 class="text-body-base font-semibold" id="ri-depth-title">Depth and difficulty</h2><p class="text-body-small text-muted-foreground">Depth of knowledge (DOK) is the thinking an item asks for. Difficulty is how learners actually did on it. They are separate measures.</p></div>
    <div class="ri-columns ri-columns-even">${mixRow('Depth of knowledge', M.mix.dok, ['DOK 1', 'DOK 2', 'DOK 3'])}${mixRow('Item difficulty, from responses', M.mix.diff, ['Easier', 'Moderate', 'Harder'])}</div>
    ${ucInsight(M, true)}
   </div></section>
   <section class="card" aria-labelledby="ri-items-title"><div class="card-content ri-section"><h2 class="text-body-base font-semibold" id="ri-items-title">Items</h2>
    ${itemTable(M, M.items, {std:true, difficulty:true})}</div></section>${note(M)}`;
 }

 // ---------- Class performance ----------
 const back = (href, text) => `<a class="btn btn-ghost btn-sm ri-back" href="${esc(href)}"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>${esc(text)}</a>`;
 const pickSkill = (M, g) => { const k = params.get('skill'); if (M.skill(k)) return M.skill(k);
  if (g === 'extend') return M.target;
  return M.inSkill(g, M.target.key).length ? M.target : M.skills.find(sk => M.inSkill(g, sk.key).length) || M.target; };
 function learnerList(M, g, sk, list) {
  const shown = 5, all = params.get('all') === '1', val = l => g === 'extend' ? l.pct + '% overall' : l.by[sk.key].pct == null ? 'No scored responses on this skill' : `${l.pct}% overall, ${l.by[sk.key].pct}% on this skill`;
  const sorted = list.slice().sort((a, c) => (a.by[sk.key].pct ?? -1) - (c.by[sk.key].pct ?? -1));
  return `<ul class="item-group item-group-divided ri-learners" role="list">${(all ? sorted : sorted.slice(0, shown)).map(l => `<li class="item"><div class="item-content"><span class="text-body-small font-semibold">${esc(l.name)}</span><span class="item-description">${val(l)}</span></div><div class="item-actions"><a class="btn btn-ghost btn-sm" href="${esc(url({learner:l.name, insight:g, skill:g === 'extend' ? null : sk.key}))}" aria-label="View ${esc(l.name)}">View</a></div></li>`).join('')}</ul>
   ${list.length > shown ? `<a class="btn btn-ghost btn-sm ri-more" href="${esc(url({insight:g, skill:g === 'extend' ? null : sk.key, all:all ? null : '1'}))}">${all ? 'Show fewer' : `+ ${list.length - shown} more learners`}</a>` : ''}`;
 }
 function classView(M, g) {
  const sk = pickSkill(M, g), list = g === 'extend' ? M.proficient : M.inSkill(g, sk.key), total = M.learners.length;
  const items = shared(M, sk, list), sc = M.learners.filter(l => l.by[sk.key].max);
  const prof = sc.length ? Math.round(sc.reduce((t, l) => t + l.by[sk.key].pct, 0) / sc.length) : 0;
  const errors = items.filter(i => i.sharedError).sort((a, c) => c.miss - a.miss);
  const uc = g === 'extend' && M.uc, picked = uc ? M.uc.learners : list;
  const head = {support:`${list.length} of ${total} learners show a shared gap: ${gapOf(M, sk)}.`,
   evidence:`${list.length} of ${total} learners do not yet have enough scored responses on ${lower(sk.name)} to judge their understanding. Unscored responses are not treated as gaps.`,
   extend:`${list.length} of ${total} learners demonstrated proficiency on every skill assessed.`}[g];
  const next = {support:'Recommended: targeted instruction, followed by reassessment when ready. One follow-up for the group is recommended rather than separate tests.',
   evidence:'Recommended: collect additional evidence before deciding on support.',
   extend:uc ? 'Recommended: explore enrichment with items that assess deeper reasoning. This is optional.' : 'Recommended: continue instruction. No further assessment is needed by default.'}[g];
  const action = {support:`Create follow-up for ${plural(list.length, 'learner')}`, evidence:`Assess understanding for ${plural(list.length, 'learner')}`,
   extend:uc ? `Explore enrichment for ${plural(picked.length, 'learner')}` : 'Explore enrichment'}[g];
  const focus = g === 'extend' ? M.items.map(i => ({...i, show:''})) : items.map(i => ({...i, show:i.sharedError ? i.pattern : i.affected ? 'No shared error' : 'Not scored'}));
  return `${back(url(), 'Back to ' + M.title)}
   <header class="ri-title"><h1 class="text-heading font-semibold">Class performance</h1><p class="text-body-small text-muted-foreground">${esc(M.title)} · ${esc(M.cls)} · ${g === 'extend' ? 'Standards ' + esc(M.standards.join(', ')) : 'Standard ' + esc(sk.std)}</p></header>
   <div class="ri-columns">
    <section class="card" aria-labelledby="ri-gap-title"><div class="card-content ri-section">
     <span>${badge(g)}${uc ? ' ' + ucBadge : ''}</span>
     <h2 class="text-body-base font-semibold" id="ri-gap-title">${esc(g === 'extend' ? 'Proficiency demonstrated' : sk.name)}</h2>
     <p class="text-body-small">${esc(head)}</p>
     ${g === 'extend' ? '' : `<div class="ri-prof"><span class="text-body-small">Class performance on ${esc(sk.std)}, ${esc(lower(sk.name))}</span>${bar(prof, 'Class performance')}</div>`}
     ${g === 'support' && errors.length ? `<div class="ri-prof"><span class="text-body-small font-semibold">Common incorrect responses</span><ul class="ri-reasons text-body-small">${errors.map(i => `<li>Item ${i.k + 1}: ${esc(lower(i.pattern))} (${i.miss} of ${i.affected} affected learners)</li>`).join('')}</ul></div>` : ''}
     ${uc ? ucInsight(M, false) : ''}
     <p class="text-body-small">${esc(next)}</p>
     <div><button type="button" class="btn${g === 'extend' && !uc ? ' btn-outline' : ''}" data-ri-follow="${g}" data-ri-skill="${esc(sk.key)}"${uc ? ' data-ri-uc="1"' : ''}>${action}</button></div>
    </div></section>
    <section class="card" aria-labelledby="ri-affected-title"><div class="card-content ri-section">
     <div><h2 class="text-body-base font-semibold" id="ri-affected-title">${g === 'extend' ? 'Learners' : 'Affected learners'}</h2><p class="text-body-small text-muted-foreground">${uc ? `${plural(picked.length, 'learner')} with full marks preselected for enrichment.` : `${list.length} grouped by shared evidence on this ${g === 'extend' ? 'assessment' : 'skill'}.`}</p></div>
     ${learnerList(M, g, sk, uc ? picked : list)}
    </div></section>
   </div>
   <section class="card" aria-labelledby="ri-evidence-title"><div class="card-content ri-section">
    <div><h2 class="text-body-base font-semibold" id="ri-evidence-title">Evidence</h2><p class="text-body-small text-muted-foreground">${g === 'extend' ? 'Every scored item, with its depth and difficulty.' : 'The scored items for this skill. Class correct is the share of scored learners with full marks.'}</p></div>
    ${itemTable(M, focus, {caption:'Evidence items', affected:g !== 'extend', difficulty:g === 'extend'})}
   </div></section>`;
 }

 // ---------- Learner performance ----------
 function learnerView(M, name) {
  const l = M.learners.find(x => x.name === name);
  if (!l) return `<p class="text-body-small">This learner has no result on this assessment.</p>`;
  const events = [...(cal().resultEvents || []), ...(cal().historyEvents || []), M.e];
  const history = [...new Map(events.map(e => [e.id,e])).values()].map(model).filter(x => x && x.cls === M.cls && x.subject === M.subject && x.learners.some(y => y.name === name)).sort((a,b) => a.e.date - b.e.date);
  const by = new Map();
  history.forEach(h => { const learner=h.learners.find(y=>y.name===name); h.standards.forEach(code => {
   const items=h.items.filter(i=>i.std===code), scored=items.filter(i=>learner.scored[i.k]), max=scored.reduce((n,i)=>n+i.marks,0), pts=scored.reduce((n,i)=>n+learner.row[i.k],0);
   if (!by.has(code)) by.set(code,[]); by.get(code).push({h,learner,items,pct:max?Math.round(pts/max*100):null});
  }); });
  const stds=[...by.entries()].map(([code,rows])=>({code,rows,label:rows[rows.length-1].h.title}));
  const selected=stds.find(x=>x.code===params.get('standard')) || stds.find(x=>x.code===M.target.std) || stds[0];
  const focus= M.skill(params.get('skill')) || M.skills.find(x=>x.std===selected?.code && l.by[x.key].status==='support') || M.skills.find(x=>x.std===selected?.code && l.by[x.key].status==='evidence') || M.skills.find(x=>x.std===selected?.code) || M.target;
  const g=l.by[focus.key].status, group=M.inSkill(g,focus.key);
  const colors=['accent-400','success','chart-3','accent-300'];
  const W=720,H=200,left=40,right=62,top=12,bottom=28,plot=W-left-right,ph=H-top-bottom, rows=16, cols=54, cw=plot/cols,ch=ph/rows;
  const dates=[...new Set(history.map(h=>h.e.date.getTime()))], x=h=>left+plot*(dates.indexOf(h.e.date.getTime())+.5)/Math.max(1,dates.length);
  const blocks=Array.from({length:cols},(_,i)=>Array.from({length:rows},(_,j)=>`<rect class="rh-block" x="${left+i*cw}" y="${top+j*ch}" width="${cw-2}" height="${ch-2}" rx="1"/>`).join('')).join('');
  const labels=[0,50,100].map(v=>`<text class="rh-perf-axis" x="33" y="${top+ph*(1-v/100)+4}" text-anchor="end">${v}%</text>`).join('');
  const marks=stds.map((st,i)=>{const pts=st.rows.filter(r=>r.pct!=null), last=pts.at(-1); return `<g data-learner-series="${i}" class="rh-growth-line is-${colors[i%colors.length]}">${pts.map(r=>`<g><title>${esc(r.h.title)}: ${r.pct}%</title>${Array.from({length:4},(_,j)=>`<rect class="rh-growth-tag" x="${x(r.h)+(j-2)*cw}" y="${top+ph*(1-r.pct/100)-ch/2}" width="${cw-2}" height="${ch-2}" rx="1"/>`).join('')}</g>`).join('')}${last?`<text class="rh-perf-axis" x="${Math.min(W-35,x(last.h)+2*cw)}" y="${top+ph*(1-last.pct/100)-5}">${last.pct}%</text>`:''}</g>`;}).join('');
  const axis=history.filter((h,i)=>i===0 || i===history.length-1 || (i%Math.ceil(history.length/4)===0)).map(h=>`<text class="rh-perf-axis" x="${x(h)}" y="${H-5}" text-anchor="middle">${h.e.date.toLocaleDateString('en-US',{month:'short'})}</text>`).join('');
  const portrait=Array.from(name).reduce((n,c)=>n+c.charCodeAt(0),0)%10;
  const needRows=M.skills.slice().sort((a,b)=>['support','evidence','extend'].indexOf(l.by[a.key].status)-['support','evidence','extend'].indexOf(l.by[b.key].status));
  return `<header class="ri-learner-head"><div class="results-hub-person"><span class="avatar avatar-lg rh-portrait"><img src="assets/avatars/learner-portraits-atlas.png" alt="" width="1983" height="793" style="--portrait-column:${portrait%5};--portrait-row:${Math.floor(portrait/5)}"></span><div class="ri-title"><h1 class="text-heading font-semibold">${esc(name)}</h1><p class="text-body-small text-muted-foreground">${esc(M.cls)}, ${esc(M.subject)}</p></div></div><a class="btn btn-outline" href="${esc(url({insight:g,skill:focus.key}))}">View class evidence</a></header>
   <div class="ri-columns ri-learner-grid"><section class="card ri-learner-chart"><div class="card-content ri-section"><h2 class="text-heading font-semibold">Progress by Standard</h2><div class="rh-growth-controls">${stds.map((st,i)=>`<label class="rh-growth-std"><input type="checkbox" class="checkbox" data-learner-series-toggle="${i}" checked><span class="rh-growth-key is-${colors[i%colors.length]}"></span><span class="text-body-small">${esc(st.label)}</span></label>`).join('')}</div><svg class="rh-growth-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Learner scores by Standard over time">${blocks}${labels}${marks}${axis}</svg></div></section>
   <section class="card"><div class="card-content ri-section"><h2 class="text-heading font-semibold">Learning needs</h2><p class="text-body-small text-muted-foreground">Prioritised for this learner</p><div class="item-group item-group-divided">${needRows.map(sk=>`<a class="btn btn-ghost ri-need-row ${sk.key===focus.key?'card-selected':''}" href="${esc(url({learner:name,standard:sk.std,skill:sk.key}))}"><span class="item-media-icon" aria-hidden="true">${l.by[sk.key].status==='support'?'↓':l.by[sk.key].status==='evidence'?'?':'✓'}</span><span class="ri-title"><span class="text-body-base font-semibold">${esc(sk.name)}</span><span class="text-body-small">${esc(l.by[sk.key].status==='support'?gapOf(M,sk):l.by[sk.key].status==='evidence'?'Too few scored responses.':'Proficiency demonstrated.')}</span></span>${badge(l.by[sk.key].status)}</a>`).join('')}</div></div></section>
   <section class="ri-section"><h2 class="text-heading font-semibold">Selected Standard evidence</h2><div class="ri-standard-control"><select class="select select-md" aria-label="Selected Standard" data-learner-standard>${stds.map(st=>`<option value="${esc(resultsUrl(st.rows.at(-1).h,{learner:name,standard:st.code}))}" ${st===selected?'selected':''}>${esc(st.label)}</option>`).join('')}</select><span class="text-body-small text-muted-foreground">${selected?.rows.length || 0} assessments</span></div><div class="table-wrap"><table class="table"><thead><tr><th>Assessment</th><th>Date</th><th>Score</th><th>Response pattern</th><th></th></tr></thead><tbody>${(selected?.rows||[]).map(r=>`<tr><td>${esc(r.h.title)}</td><td>${esc(r.h.date)}</td><td>${r.pct==null?'Not scored':r.pct+'%'}</td><td><div class="ri-response-pattern">${r.items.map(i=>`<span class="badge badge-${!r.learner.scored[i.k]?'secondary':r.learner.row[i.k]===i.marks?'success':r.learner.row[i.k]>0?'warning':'destructive'}" title="${esc(i.name)}: ${!r.learner.scored[i.k]?'Not scored':r.learner.row[i.k]+' of '+i.marks}">${!r.learner.scored[i.k]?'?':r.learner.row[i.k]===i.marks?'✓':r.learner.row[i.k]>0?'~':'×'}</span>`).join('')}</div></td><td><a class="btn btn-ghost btn-sm" href="${esc(resultsUrl(r.h,{learner:name,standard:selected.code,responses:'1'}))}#ri-item-responses">View responses →</a></td></tr>`).join('')}</tbody></table></div><p class="text-body-small text-muted-foreground">✓ Full marks, ~ Partial marks, × Incorrect, ? Not scored. Missing evidence does not indicate low proficiency.</p></section>
   <section class="card"><div class="card-content ri-section"><h2 class="text-heading font-semibold">Recommended next step</h2><p>${g==='support'?`Reassess ${esc(gapOf(M,focus))} after targeted instruction.`:g==='evidence'?`Collect more evidence on ${esc(focus.name)}.`:'Continue instruction or assess deeper reasoning if appropriate.'}</p><div><button type="button" class="btn" data-ri-follow="${g}" data-ri-skill="${esc(focus.key)}" data-ri-only="${esc(name)}">${g==='support'?'Create follow-up':g==='evidence'?'Assess understanding':'Explore enrichment'}</button></div><a class="btn btn-ghost" href="${esc(url({insight:g,skill:focus.key}))}">View ${group.length} learners with ${g==='support'?'shared gap':'similar evidence'} →</a></div></section></div>
   ${params.get('responses')==='1'?`<section class="card"><div class="card-content ri-section"><h2 id="ri-item-responses" class="text-heading font-semibold">Item responses</h2>${itemTable(M,M.items.map(i=>({...i,mark:l.scored[i.k]?`${l.row[i.k]} of ${i.marks}`:'Not scored',show:l.scored[i.k]&&l.row[i.k]<i.marks?i.pattern:''})),{std:true,markCol:true,caption:'Marks on each item'})}</div></section>`:''}`;
 }
 // ---------- Findings (shared with the Results overview) ----------
 // What scored evidence shows for a set of learners. Findings can overlap; each lists only its own learners.
 const resultsUrl = (M, extra) => 'CAP-T13-Results.dc.html?' + new URLSearchParams({calendarEvent:M.e.id, ...extra}).toString();
 function findings(M, set) {
  const ids = new Set(set.map(l => l.name)), pick = list => list.filter(l => ids.has(l.name)), out = [], stds = M.standards.join(', ');
  M.skills.forEach(sk => { const list = pick(M.inSkill('support', sk.key)); if (list.length) out.push({id:'gap-' + sk.key, kind:'support', title:list.length > 1 ? 'Shared Standard gap' : 'Standard gap', learners:list, std:sk.std, detail:sk.name,
   why:`${list.length > 1 ? 'Shared gap' : 'Gap'}: ${gapOf(M, sk)}.`, action:{label:'Create follow-up', follow:'support', key:sk.key}}); });
  const lo = M.items.filter(i => i.dok === 1), hi = M.items.filter(i => i.dok >= 2);
  const share = (l, arr) => { let p = 0, m = 0; arr.forEach(i => { if (l.scored[i.k]) { p += l.row[i.k]; m += i.marks; } }); return m ? p / m : null; };
  if (lo.length && hi.length) { const list = pick(M.learners.filter(l => share(l, lo) >= .75 && share(l, hi) != null && share(l, hi) < .5));
   if (list.length) out.push({id:'dok', kind:'dok', title:'Weak higher-DOK performance', learners:list, std:[...new Set(hi.map(i => i.std))].join(', '), detail:'DOK ' + [...new Set(hi.map(i => i.dok))].join(' and '),
    why:'Secure on routine DOK 1 items, weaker on items that need reasoning.', action:{label:'Review evidence', href:resultsUrl(M, {rtab:'standards'})}}); }
  const rec = M.items.map(i => { const sc = M.learners.filter(l => ids.has(l.name) && l.scored[i.k]), miss = sc.filter(l => l.row[i.k] < i.marks); return {i, miss, share:sc.length ? miss.length / sc.length : 0}; })
   .filter(x => x.miss.length >= 3 && x.share >= .4).sort((a, c) => c.miss.length - a.miss.length)[0];
  if (rec) out.push({id:'errors', kind:'errors', title:'Recurring incorrect responses', learners:rec.miss, std:rec.i.std, detail:'Item ' + (rec.i.k + 1), why:`Same error pattern: ${lower(rec.i.pattern)}.`,
   action:{label:'Review items', href:resultsUrl(M, {rtab:'standards'})}});
  M.skills.forEach(sk => { const list = pick(M.inSkill('evidence', sk.key)); if (list.length) out.push({id:'ev-' + sk.key, kind:'evidence', title:'Insufficient evidence', learners:list, std:sk.std, detail:sk.name,
   why:'Too few scored responses to judge. Unscored responses are not gaps.', action:{label:'Collect evidence', follow:'evidence', key:sk.key}}); });
  if (M.uc) { const list = pick(M.uc.learners); if (list.length) out.push({id:'uc', kind:'uc', title:'Learners may be underchallenged', learners:list, std:stds, detail:pctList(M.mix.dok),
   why:'High results on a Test that mainly assessed routine procedures.', action:{label:'Explore enrichment', follow:'extend', uc:true}}); }
  const dok3 = M.items.filter(i => i.dok === 3);
  const ready = pick(M.proficient.filter(l => l.pct >= 85 && dok3.some(i => l.scored[i.k] && l.row[i.k] >= i.marks) && !(M.uc && M.uc.learners.includes(l))));
  if (ready.length) out.push({id:'ready', kind:'ready', title:'Ready for extension', learners:ready, std:stds, detail:'Full marks on DOK 3', why:'Evidence supports deeper reasoning.', action:{label:'Explore enrichment', follow:'extend'}});
  const prof = pick(M.proficient); if (prof.length) out.push({id:'prof', kind:'prof', title:'Proficiency demonstrated', learners:prof, std:stds, detail:'Every skill assessed',
   why:'Continue instruction. No further assessment is needed by default.', action:{label:'Review Standards', href:resultsUrl(M, {rtab:'standards'})}});
  return out;
 }
 window.capResultsAnalysis = {model, findings, followUp, gapOf, STATUS, RULES, resultsUrl};

 // ---------- Mounting ----------
 if (!params.has('calendarEvent')) return;
 let M = null, tab = params.get('rtab') || 'summary';
 const sub = params.get('learner') ? 'learner' : STATUS[params.get('insight')] ? 'insight' : '';
 function tabs() {
  return `<div class="tabs-list ri-tabs" role="tablist" aria-label="Assessment results">${[['summary', 'Summary'], ['standards', 'Standards'], ['learners', 'Learners']].map(([k, label]) =>
   `<button type="button" class="tab" role="tab" id="ri-tab-${k}" aria-selected="${tab === k}" aria-controls="ri-panel" tabindex="${tab === k ? 0 : -1}" data-ri-tab="${k}">${label}</button>`).join('')}</div>`;
 }
 function apply(page) {
  const layout = page.querySelector('.rr-layout'), heading = page.querySelector('.rr-heading'), backLink = page.querySelector('.results-report-back');
  let host = page.querySelector('[data-ri]');
  if (!host) {
   host = document.createElement('div'); host.dataset.ri = ''; host.className = 'ri';
   if (sub) { page.prepend(host); host.innerHTML = sub === 'learner' ? learnerView(M, params.get('learner')) : classView(M, params.get('insight')); }
   else { heading.after(host); host.innerHTML = `<p class="text-body-small text-muted-foreground ri-meta">${esc(M.subject)} · ${esc(M.cls)} · ${M.learners.length} learners assessed${M.date ? ' · ' + esc(M.date) + ' 2026' : ''}${M.illustrative ? ' · Illustrative data' : ''}</p>${tabs()}<div id="ri-panel" role="tabpanel" aria-labelledby="ri-tab-${tab}" class="ri-panel" data-ri-panel></div>`; }
  }
  const hideAll = Boolean(sub);
  [heading, backLink].forEach(el => { if (el && el.hidden !== hideAll) el.hidden = hideAll; });
  const hideLayout = hideAll || tab !== 'learners';
  if (layout && layout.hidden !== hideLayout) layout.hidden = hideLayout;
  const panel = host.querySelector('[data-ri-panel]');
  if (panel && panel.dataset.tab !== tab) { panel.dataset.tab = tab; panel.setAttribute('aria-labelledby', 'ri-tab-' + tab); panel.innerHTML = tab === 'summary' ? summary(M) : tab === 'standards' ? standards(M) : ''; }
 }
 function mount() {
  const page = document.querySelector('.rr-page');
  if (!page || !page.querySelector('.rr-heading')) return;
  M = M || model();
  if (!M) return;
  apply(page);
 }
 document.addEventListener('change', event => {
  if(event.target.matches('[data-learner-standard]')) { location.assign(event.target.value); return; }; const t=event.target.closest('[data-learner-series-toggle]');
  if(t) document.querySelectorAll('[data-learner-series="'+t.dataset.learnerSeriesToggle+'"]').forEach(g=>g.style.display=t.checked?'':'none');
 });
 document.addEventListener('click', event => {
  const t = event.target.closest('[data-ri-tab]');
  if (t) { tab = t.dataset.riTab; const q = new URLSearchParams(location.search); tab === 'summary' ? q.delete('rtab') : q.set('rtab', tab); history.replaceState(history.state, '', '?' + q.toString());
   document.querySelectorAll('[data-ri-tab]').forEach(b => { b.setAttribute('aria-selected', String(b === t)); b.tabIndex = b === t ? 0 : -1; }); mount(); t.focus(); return; }
  const f = event.target.closest('[data-ri-follow]');
  if (f && M) {
   const g = f.dataset.riFollow, key = f.dataset.riSkill;
   const names = f.dataset.riOnly ? [f.dataset.riOnly] : (g === 'extend' ? (f.dataset.riUc && M.uc ? M.uc.learners : M.proficient) : M.inSkill(g, key)).map(l => l.name);
   followUp(M, g, key, names);
  }
 });
 document.addEventListener('keydown', event => {
  const t = event.target.closest('[data-ri-tab]');
  if (!t) return;
  const list = [...document.querySelectorAll('[data-ri-tab]')], i = list.indexOf(t);
  const n = {ArrowRight:i + 1, ArrowLeft:i - 1, Home:0, End:list.length - 1}[event.key];
  if (n == null) return;
  event.preventDefault(); list[(n + list.length) % list.length].click();
 });
 const start = () => { mount(); new MutationObserver(() => mount()).observe(document.body, {childList:true, subtree:true}); };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
