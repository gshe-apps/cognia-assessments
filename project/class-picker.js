/* 22 Dec 2026 (designer): the class selector from the new-user Overview (Get started) as a shared popover, so other
   screens use the same component: a search, Grade and Subject filters, Recent and All classes, then Select class.
   The markup and classes match the Overview popover (ovg-pop), so it looks the same.

   capClassPicker.button({cls, subject}, count)                               the closed selector, with an optional count badge
   capClassPicker.toggle({
     classes: [{grade: 6, subject: 'Mathematics', cls: 'Grade 6A', n: 24}],   the classes to choose from
     current: {cls: 'Grade 6A', subject: 'Mathematics'},
     all: {cls: 'All classes', subject: '', n: 160},                          optional first row that clears the filter
     onUse: choice => {}                                                      choice is one entry of classes
   }, triggerButton) */
(() => {
  'use strict';
  const RECENT = 'capOverviewRecentV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CHEV = svg('<path d="m6 9 6 6 6-6"/>');
  const short = s => s.replace('English Language Arts', 'English').replace('Natural Sciences & Technology', 'Science');
  const pair = c => `<span class="ovg-pair"><span>${esc(c.cls)}</span>${c.subject ? `<span>${esc(short(c.subject))}</span>` : ''}</span>`;
  const key = c => c.cls + '|' + c.subject;
  const uniq = a => [...new Set(a)];
  let pop, opts, trigger, pick;

  const find = s => pop.querySelector(s);
  function recent() {
    let r = [];
    try { r = JSON.parse(sessionStorage.getItem(RECENT)) || []; } catch {}
    return uniq([opts.current, ...r].map(key)).map(k => opts.classes.find(c => key(c) === k)).filter(Boolean).slice(0, 3);
  }

  function render() {
    const q = find('[data-ccp-q]').value.trim().toLowerCase(), g = find('[data-ccp-grade]').value, s = find('[data-ccp-subject]').value;
    const ok = c => (!g || String(c.grade) === g) && (!s || c.subject === s) && (!q || `${c.cls} ${short(c.subject)} ${c.subject} grade ${c.grade}`.toLowerCase().includes(q));
    const row = c => { const on = key(c) === key(pick); return `<li><button type="button" class="ovg-row text-body-base${on ? ' is-on' : ''}" data-ccp-pick="${esc(key(c))}" aria-current="${on}">${pair(c)}<span class="text-body-small text-muted-foreground">${c.n} learners</span><span class="ovg-tick" aria-hidden="true">${on ? svg('<path d="M20 6 9 17l-5-5"/>') : ''}</span></button></li>`; };
    const group = (title, list) => `<p class="ovg-group text-body-small font-semibold text-muted-foreground">${title}</p><ul class="ovg-list" role="list">${list.map(row).join('')}</ul>`;
    const rec = q ? [] : recent().filter(ok), all = opts.classes.filter(ok);
    find('[data-ccp-lists]').innerHTML = (opts.all && !q && !g && !s ? `<ul class="ovg-list" role="list">${row(opts.all)}</ul>` : '') + (rec.length ? group('Recent', rec) + '<hr class="ovg-rule">' : '')
      + (all.length ? group(`All classes (${all.length})`, all) : '<p class="text-body-small text-muted-foreground ovg-none">No classes match your search.</p>');
    find('[data-ccp-use]').disabled = pick !== opts.all && !ok(pick);
  }

  function close(focus) {
    if (!pop) return;
    pop.remove(); pop = null;
    trigger.setAttribute('aria-expanded', 'false');
    if (focus) trigger.focus();
  }

  function open(o, from) {
    opts = o; trigger = from;
    pick = o.classes.find(c => key(c) === key(o.current)) || o.all || o.classes[0];
    const options = (first, list) => `<option value="">${first}</option>` + list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
    pop = document.createElement('div');
    pop.className = 'popover ovg-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose a class');
    pop.innerHTML = `<div class="search ovg-search"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input class="input search-input" type="search" placeholder="Search class, grade or subject" aria-label="Search class, grade or subject" data-ccp-q autocomplete="off"></div>
      <div class="ovg-filters"><label class="sr-only" for="ccp-grade">Grade</label><select class="select" id="ccp-grade" data-ccp-grade>${options('All grades', uniq(o.classes.map(c => c.grade)).map(g => [g, 'Grade ' + g]))}</select><label class="sr-only" for="ccp-subject">Subject</label><select class="select" id="ccp-subject" data-ccp-subject>${options('All subjects', uniq(o.classes.map(c => c.subject)).map(s => [s, short(s)]))}</select></div>
      <div class="ovg-lists" data-ccp-lists></div><button type="button" class="btn" data-ccp-use>Select class</button>`;
    pop.addEventListener('input', render);
    pop.addEventListener('change', render);
    pop.addEventListener('click', e => {
      const p = e.target.closest('[data-ccp-pick]');
      if (p) { pick = opts.classes.find(c => key(c) === p.dataset.ccpPick) || opts.all; render(); [...pop.querySelectorAll('[data-ccp-pick]')].find(b => b.dataset.ccpPick === key(pick))?.focus(); return; }
      if (e.target.closest('[data-ccp-use]')) { const done = opts.onUse, c = pick; close(true); done?.(c); }
    });
    from.parentElement.append(pop);
    from.setAttribute('aria-expanded', 'true');
    // Keep the popover inside the window, whichever side the selector sits on.
    const box = pop.getBoundingClientRect();
    pop.style.insetInlineStart = Math.min(0, document.documentElement.clientWidth - 16 - box.right) + 'px';
    pop.style.maxBlockSize = Math.max(240, innerHeight - box.top - 16) + 'px';
    render(); find('[data-ccp-q]').focus();
  }

  // Cognia mounts the grade and subject listboxes outside the picker.
  const inFilter = target => {
    const menu = target.closest?.('[role="listbox"]');
    return !!menu && [...pop.querySelectorAll('select')].some(s => s.getAttribute('aria-controls') === menu.id || s.labels[0]?.id === menu.getAttribute('aria-labelledby'));
  };
  document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !trigger.contains(e.target) && !inFilter(e.target)) close(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop && !inFilter(e.target)) close(true); });

  window.capClassPicker = {
    button: (c, count) => `<div class="ovg-switch-wrap"><button type="button" class="btn btn-ghost ovg-switch" aria-haspopup="dialog" aria-expanded="false" aria-label="Class: ${esc([c.cls, c.subject, count].filter(Boolean).join(', '))}" data-class-pick>${pair(c)}${count ? `<span class="badge badge-secondary ovg-active-count text-body-small font-semibold">${esc(count)}</span>` : ''}${CHEV}</button></div>`,
    toggle(o, from) { const was = pop && trigger === from; close(false); if (!was) open(o, from); }
  };
})();
