/* 20 Dec 2026 (designer): the "Choose where to start" class picker from Overview (Change class) as a shared dialog,
   so other screens can use the same component. Grade, Subject and Class columns, a search, and a footer with the
   choice and its primary action. The markup and classes match the Overview dialog (ov-picker), so it looks the same.

   window.capClassPicker.open({
     classes: [{grade: 6, subject: 'Mathematics', cls: 'Grade 6A', n: 24}],  the classes to choose from
     current: {cls: 'Grade 6A', subject: 'Mathematics'},
     title, useLabel, note,                                                  optional copy
     onUse: choice => {}                                                     choice is one entry of classes
   }, triggerButton) */
(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  let dlg, opts, draft, trigger;

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'dialog ov-picker theme-assessments cap-class-picker';
    dlg.setAttribute('aria-labelledby', 'ccp-title');
    dlg.innerHTML = `<header class="dialog-header"><h2 class="dialog-title" id="ccp-title"></h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close" data-ccp-close>${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button></header>
      <div class="search"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input class="search-input" type="search" placeholder="Search grades, subjects or classes, for example &quot;6B&quot;" aria-label="Search grades, subjects or classes" autocomplete="off" data-ccp-q></div>
      <div class="dialog-body"><div class="ov-picker-cols">
        <section class="ov-picker-col" aria-labelledby="ccp-grade"><h3 class="text-body-small font-semibold text-muted-foreground" id="ccp-grade">Grade</h3><div class="tabs-list tabs-list-vertical" role="group" aria-labelledby="ccp-grade" data-ccp-grades></div></section>
        <section class="ov-picker-col" aria-labelledby="ccp-subject"><h3 class="text-body-small font-semibold text-muted-foreground" id="ccp-subject">Subject</h3><div class="tabs-list tabs-list-vertical" role="group" aria-labelledby="ccp-subject" data-ccp-subjects></div></section>
        <section class="ov-picker-col" aria-labelledby="ccp-class"><div class="ov-picker-classhead"><h3 class="text-body-small font-semibold text-muted-foreground" id="ccp-class">Class</h3><span class="text-body-small font-semibold text-muted-foreground" aria-hidden="true">Learners</span></div><ul class="dialog-list" aria-labelledby="ccp-class" data-ccp-classes></ul></section>
      </div></div>
      <footer class="dialog-footer"><p class="text-body-small ov-picker-sum" aria-live="polite"><strong class="font-semibold" data-ccp-sum></strong> <span class="text-muted-foreground" data-ccp-meta></span></p><button type="button" class="btn btn-lg" data-ccp-use></button></footer>`;
    document.body.append(dlg);
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-ccp-close]')) { dlg.close(); return; }
      const g = e.target.closest('[data-ccp-grade]'); if (g) { draft.grade = +g.dataset.ccpGrade; render(); dlg.querySelector('[data-ccp-grade][aria-pressed="true"]')?.focus(); return; }
      const s = e.target.closest('[data-ccp-subject]'); if (s) { draft.subject = s.dataset.ccpSubject; render(); dlg.querySelector('[data-ccp-subject][aria-pressed="true"]')?.focus(); return; }
      if (e.target.closest('[data-ccp-use]')) use();
    });
    dlg.addEventListener('change', e => { if (e.target.name === 'ccp-class') { draft.cls = e.target.value; render(); dlg.querySelector('[data-ccp-classes] input:checked')?.focus(); } });
    dlg.addEventListener('input', e => { if (e.target.matches('[data-ccp-q]')) render(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-ccp-q]')) { e.preventDefault(); use(); } });
    dlg.addEventListener('close', () => trigger?.focus());
  }

  // A number finds that grade, a class code ("6B") finds that class, other words match the start of a word.
  const matches = (q, c) => {
    const code = c.cls.replace(/^Grade\s*/i, '').toLowerCase(), words = ['grade', String(c.grade), code, ...c.subject.toLowerCase().split(/[^a-z]+/).filter(Boolean)];
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(t => /^\d+$/.test(t) ? t === String(c.grade) : /^\d+[a-z]$/.test(t) ? t === code : words.some(w => w.startsWith(t)));
  };
  const uniq = a => [...new Set(a)];

  function render() {
    const q = dlg.querySelector('[data-ccp-q]').value.trim(), all = opts.classes, hits = all.filter(c => !q || matches(q, c));
    const gs = uniq(hits.map(c => c.grade)).sort((a, b) => a - b);
    if (gs.length && !gs.includes(draft.grade)) draft.grade = gs[0];
    const ss = uniq(hits.filter(c => c.grade === draft.grade).map(c => c.subject));
    if (ss.length && !ss.includes(draft.subject)) draft.subject = ss[0];
    const cs = hits.filter(c => c.grade === draft.grade && c.subject === draft.subject);
    if (cs.length && !cs.some(c => c.cls === draft.cls)) draft.cls = cs[0].cls;
    const none = '<p class="text-body-small text-muted-foreground ov-picker-none">No matches</p>';
    dlg.querySelector('[data-ccp-grades]').innerHTML = gs.length ? gs.map(g => `<button type="button" class="tab" data-ccp-grade="${g}" aria-pressed="${g === draft.grade}">Grade ${g}</button>`).join('') : none;
    dlg.querySelector('[data-ccp-subjects]').innerHTML = ss.length ? ss.map(s => `<button type="button" class="tab" data-ccp-subject="${esc(s)}" aria-pressed="${s === draft.subject}">${esc(s)}</button>`).join('') : none;
    dlg.querySelector('[data-ccp-classes]').innerHTML = cs.length ? cs.map(c => `<li><label class="dialog-list-item"><input class="radio" type="radio" name="ccp-class" value="${esc(c.cls)}"${c.cls === draft.cls ? ' checked' : ''}><span class="text-body-base">${esc(c.cls)}</span><span class="badge badge-secondary" aria-label="${c.n} learners">${c.n}</span></label></li>`).join('') : `<li>${none}</li>`;
    const pick = cs.find(c => c.cls === draft.cls);
    dlg.querySelector('[data-ccp-sum]').textContent = pick ? `${pick.cls}, ${pick.subject}` : 'Nothing matches your search';
    dlg.querySelector('[data-ccp-meta]').textContent = pick ? `${pick.n} learners.${opts.note ? ' ' + opts.note : ''}` : 'Try a grade, a subject or a class such as 6B.';
    dlg.querySelector('[data-ccp-use]').disabled = !pick;
  }

  function use() {
    const pick = opts.classes.find(c => c.grade === draft.grade && c.subject === draft.subject && c.cls === draft.cls && (!dlg.querySelector('[data-ccp-q]').value.trim() || matches(dlg.querySelector('[data-ccp-q]').value.trim(), c)));
    if (!pick) { dlg.querySelector('[data-ccp-q]').focus(); return; }
    dlg.close(); opts.onUse?.(pick);
  }

  window.capClassPicker = {
    open(o, from) {
      if (!dlg) build();
      opts = o; trigger = from;
      const cur = o.classes.find(c => c.cls === o.current?.cls && (!o.current.subject || c.subject === o.current.subject)) || o.classes[0];
      draft = {grade: cur.grade, subject: cur.subject, cls: cur.cls};
      dlg.querySelector('#ccp-title').textContent = o.title || 'Choose a class';
      dlg.querySelector('[data-ccp-use]').innerHTML = esc(o.useLabel || 'Use this') + svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
      dlg.querySelector('[data-ccp-q]').value = '';
      render(); dlg.showModal();
      dlg.querySelector('.dialog-body').scrollTop = 0; dlg.querySelector('[data-ccp-grade][aria-pressed="true"]')?.focus();
    }
  };
})();
