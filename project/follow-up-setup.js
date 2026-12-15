/* 14 Dec: Follow-up assessment setup. Results' Create follow-up lands here (CAP-T04-Setup.dc.html?followup=1) before
   Test setup: the assessment name, subject, grade and intent, what the test should cover, the result that prompted
   it and the learners it is for. "Find recommended tests" saves the intent and continues to Test setup, which
   recommends tests for it; "Back" returns to Results. Data comes from the follow-up Results stored (capFollowUpV1). */
(function () {
  const params = new URLSearchParams(location.search);
  if (params.get('followup') !== '1' || params.get('plan') === 'done') return;
  const KEY = 'capFollowUpV1';
  let record = {};
  try { record = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (cls, paths) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const arrow = svg('fu-icon', '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
  const back = svg('fu-icon', '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>');
  const title = params.get('title') || 'Follow-up: Fractions on a number line';
  const subject = /english|ela/i.test(params.get('subject') || record.subject || '') ? 'English language arts' : 'Mathematics';
  const grade = String(params.get('grade') || record.grade || '6');
  const intent = record.text || 'Check whether learners can accurately place and compare fractions on a number line after targeted support.';
  const learners = Array.isArray(record.learners) && record.learners.length ? record.learners : Array.from({ length: 15 });
  const cls = record.cls || 'Grade ' + grade + 'A';
  const covers = record.covers || ['Locate fractions on a number line', 'Use equivalent fractions to identify positions', 'Explain placement and compare fractions'];
  const returnTo = params.get('returnTo') || 'CAP-T13-Results.dc.html';
  const faces = [1, 2, 3, 4, 5].slice(0, Math.min(5, learners.length)).map(n => `<img src="assets/overview-first-use/portrait${n}.png" alt="">`).join('');
  const more = learners.length > 5 ? `<span class="fu-more">+${learners.length - 5}</span>` : '';
  const select = (id, label, options, value) => `<div class="field"><label class="label" for="${id}">${label}</label><span class="select-wrap"><select class="select" id="${id}">${options.map(o => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></span></div>`;
  const markup = `<section class="follow-up-setup" aria-labelledby="fu-title">
    <header class="fu-heading"><a class="btn btn-ghost btn-icon" href="${esc(returnTo)}" aria-label="Back to results">${back}</a><h1 class="text-heading font-semibold" id="fu-title">Create follow-up</h1></header>
    <div class="fu-grid">
     <section class="card fu-setup" aria-labelledby="fu-setup-title"><div class="card-content fu-card-body">
      <h2 class="text-body-base font-semibold" id="fu-setup-title">Assessment setup</h2>
      <div class="field"><label class="label" for="fu-name">Assessment name</label><input class="input" id="fu-name" value="${esc(title)}"></div>
      <div class="fu-pair">${select('fu-subject', 'Subject', ['Mathematics', 'English language arts'], subject)}${select('fu-grade', 'Grade', ['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'], 'Grade ' + grade)}</div>
      <div class="field"><label class="label" for="fu-intent">Assessment intent</label><textarea class="textarea" id="fu-intent" rows="3">${esc(intent)}</textarea></div>
      <fieldset class="fu-covers"><legend class="label">What the test should cover</legend>
       ${covers.map((c, i) => `<label class="fu-cover" for="fu-cover-${i}"><input class="checkbox" type="checkbox" id="fu-cover-${i}" checked><span class="text-body-small">${esc(c)}</span></label>`).join('')}
      </fieldset>
     </div></section>
     <div class="fu-side">
      <section class="card fu-result" aria-labelledby="fu-result-title"><div class="card-content fu-card-body">
       <div class="fu-card-head"><h2 class="text-body-base font-semibold" id="fu-result-title">Based on results</h2></div><p class="text-body-small text-muted-foreground">${esc(record.sourceTitle||cls)}</p><p class="text-body-base">${esc(record.observed||record.question||record.text||intent)}</p>${record.interpretation?`<p class="text-body-small">Possible interpretation: ${esc(record.interpretation)}</p>`:''}<dl class="fu-meta">${record.standard?`<div><dt class="text-body-small text-muted-foreground">Standard</dt><dd class="text-body-small">${esc(record.standard)}</dd></div>`:''}${record.dok?`<div><dt class="text-body-small text-muted-foreground">DOK</dt><dd class="text-body-small">${esc(record.dok)}</dd></div>`:''}</dl>${(record.suggestedItems||[]).length?`<p class="text-body-small text-muted-foreground">Suggested item to include</p><p class="text-body-small">${esc(record.suggestedItems[0])}</p>`:''}<p class="text-body-small text-muted-foreground">Review the responses before choosing the next task. Nothing is assigned until you confirm learners and sessions.</p><a class="btn btn-outline fu-center" href="${esc(returnTo)}">Review responses</a>
      </div></section>
      <section class="card fu-learners" aria-labelledby="fu-learners-title"><div class="card-content fu-card-body">
       <h2 class="text-body-base font-semibold" id="fu-learners-title">Selected learners</h2>
       <p class="text-body-small text-muted-foreground">${learners.length} learners from ${esc(cls)}, a temporary group for this follow-up only</p>
       ${learners.some(n=>typeof n==='string')?`<ul class="chip-list" aria-label="Selected learners">${learners.map(n=>`<li class="chip">${esc(n)}</li>`).join('')}</ul>`:`<div class="fu-faces" aria-hidden="true">${faces}${more}</div>`}
       <p class="text-body-small text-muted-foreground">Chosen from the responses you reviewed. You can change them again before assigning.</p>
       <a class="btn btn-outline fu-center" href="${esc(returnTo)}">Edit learners</a>
      </div></section>
     </div>
    </div>
    <footer class="fu-footer"><a class="btn btn-outline" href="${esc(returnTo)}">Back</a><button type="button" class="btn" data-fu-continue>Find recommended tests ${arrow}</button></footer>
   </section>`;

  function init() {
    const holder = document.createElement('div');
    holder.innerHTML = markup;
    const section = holder.firstElementChild;
    document.documentElement.dataset.followUpPlan = 'true';
    document.title = 'Educator · Create follow-up';
    // Test setup renders into main and can replace it, so keep the section placed.
    const place = () => { const main = document.querySelector('main'); if (main && section.parentElement !== main) main.prepend(section); };
    place();
    new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
    section.querySelector('[data-fu-continue]').addEventListener('click', () => {
      const name = section.querySelector('#fu-name').value.trim() || title, text = section.querySelector('#fu-intent').value.trim();
      const gradeValue = section.querySelector('#fu-grade').value.replace('Grade ', ''), subjectValue = section.querySelector('#fu-subject').value;
      try { localStorage.setItem(KEY, JSON.stringify({ ...record, text: text || record.text, grade: gradeValue, subject: subjectValue, covers: covers.filter((_,i)=>section.querySelector(`#fu-cover-${i}`).checked) })); } catch {}
      const next = new URLSearchParams(location.search);
      next.set('title', name); next.set('grade', gradeValue); next.set('subject', subjectValue); next.set('plan', 'done');
      location.assign('CAP-T04-Setup.dc.html?' + next.toString());
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
