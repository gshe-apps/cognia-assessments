/* 20 Dec 2026 (designer mock-ups): the Item Library selection dock.
   Collapsed, it is a floating black pill: stacked item numbers, "5 items · 7 points · ~14 min", how many items are
   suggested for the intent, and an expand button. Expanded, the page dims and "Your selection" rises from the
   bottom: the chosen items in order (drag to reorder, × to remove), items suggested for the intent with Add, and
   the intent coverage. "Create test with n items" sits at the top right of the page. It reuses the selection and
   Create test of item-bank-switcher.js (window.capItemDock and [data-bulk-start]); the older bar stays hidden. */
(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>'};
  let open = false, sig = '', dragId = null;

  const pts = it => Number(it.marks || String(it.req || '').match(/worth (\d+) points?/)?.[1] || it.points || 1);
  const written = it => /short|written|extended|essay|text/i.test(it.type || '');
  const mins = list => list.reduce((n, it) => n + (written(it) ? 4 : 2), 0);
  const dok = it => it.dok || it.DOK || String(it.req || '').match(/(?:DOK|depth of knowledge) (\d)/i)?.[1] || '';
  const std = it => it.std || it.standard || '';
  const meta = parts => parts.filter(Boolean).map((p, k) => k ? `<span class="ibd-sep">${esc(p)}</span>` : esc(p)).join('');
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const intentText = () => { const st = window.capItemDock?.state() || {}; return String(window.capItemIntentContext?.text || st.ibQ || ''); };

  // What the intent asks for, and which chosen items cover it. Explaining needs at least two items.
  const CONCEPTS = [
    {name: 'Unlike denominators', ask: /unlike|denominator|add|subtract|sum/i, has: it => /\d\/\d+\s*[+−-]\s*\d\/\d+|unlike|denominator/i.test(it.stem + ' ' + (it.why || ''))},
    {name: 'Word problems', ask: /word|real|context|problem|situation/i, has: it => /cup|mile|ribbon|jug|litre|recipe|pizza|run|bought|word problem| m of /i.test(it.stem + ' ' + (it.why || ''))},
    {name: 'Equivalent fractions', ask: /equivalent/i, has: it => /equivalent/i.test(it.stem + ' ' + (it.why || ''))},
    {name: 'Explain why', ask: /explain|why|reason|justify/i, has: it => written(it) || /explain|why|error|mistake|fix/i.test(it.stem), need: 2}
  ];
  function coverage(list) {
    const q = intentText();
    return CONCEPTS.filter(c => c.ask.test(q)).map(c => { const n = list.filter(c.has).length; return {...c, n, ok: n >= (c.need || 1)}; });
  }
  function suggestions(list) {
    const api = window.capItemDock, all = api.data(), chosen = new Set(list.map(it => it.id));
    const grade = list[0]?.grade, subject = list[0]?.subject, stds = new Set(list.map(std));
    const pool = all.filter(it => !chosen.has(it.id) && (!grade || String(it.grade) === String(grade)) && (!subject || it.subject === subject) && (!stds.size || stds.has(std(it))));
    const gaps = coverage(list).filter(c => !c.ok);
    const score = it => gaps.filter(c => c.has(it)).length * 2 + (written(it) ? 1 : 0);
    const ranked = [...pool].sort((a, b) => score(b) - score(a));
    const picks = ranked.slice(0, 2).map(it => {
      const gap = gaps.find(c => c.has(it));
      const why = !gap ? (it.why || it.desc || `Also covers ${std(it)}`) : gap.name === 'Explain why'
        ? `Your intent asks learners to explain. Only ${plural(gap.n, 'chosen item')} ${gap.n === 1 ? 'does' : 'do'}.`
        : `Adds ${gap.name.toLowerCase()}, which your test doesn't cover yet.`;
      return {it, why};
    });
    return {picks, total: pool.length};
  }

  function pill(list, sug) {
    const chips = list.slice(0, 5).map((_, k) => `<span class="ibd-chip text-body-small font-semibold">${k + 1}</span>`).join('') + (list.length > 5 ? `<span class="ibd-chip text-body-small font-semibold">+${list.length - 5}</span>` : '');
    return `<section class="card card-floating on-dark ibd-pill" aria-label="Your selection"><button type="button" class="ibd-pill-open" data-ibd-toggle aria-expanded="false" aria-controls="ibd-panel">
      <span class="ibd-chips" aria-hidden="true">${chips}</span>
      <span class="text-body-base ibd-pill-sum"><strong class="font-semibold">${plural(list.length, 'item')}</strong><span class="ibd-sep">${plural(list.reduce((n, it) => n + pts(it), 0), 'point')}</span><span class="ibd-sep">~${mins(list)} min</span></span>
      ${sug.picks.length ? `<span class="ibd-pill-div" aria-hidden="true"></span><span class="text-body-base ibd-pill-sug"><span class="ibd-dot" aria-hidden="true"></span>${sug.picks.length} suggested for your intent</span>` : ''}
      <span class="ibd-pill-btn" aria-hidden="true">${svg(I.up)}</span><span class="sr-only">Open your selection</span></button>${createBtn(list, 'btn-inverse')}</section>`;
  }

  function panel(list, sug) {
    const total = list.reduce((n, it) => n + pts(it), 0), stds = [...new Set(list.map(std).filter(Boolean))];
    const rows = list.map((it, k) => `<li class="ibd-row" draggable="true" data-ibd-id="${esc(it.id)}"><span class="ibd-grip" aria-hidden="true">${svg(I.grip)}</span><span class="ibd-num text-body-base font-semibold">${k + 1}</span><span class="text-body-base ibd-stem">${esc(it.stem)}</span><span class="text-body-base text-muted-foreground ibd-pts">${pts(it)} ${pts(it) === 1 ? 'pt' : 'pts'}</span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-ibd-remove="${esc(it.id)}" aria-label="Remove item ${k + 1}">${svg(I.x)}</button></li>`).join('');
    const cards = sug.picks.map(({it, why}) => `<li class="ibd-sug"><div class="ibd-sug-top"><p class="text-body-base font-semibold">${esc(it.stem)}</p><button type="button" class="btn btn-secondary" data-ibd-add="${esc(it.id)}">${svg(I.plus)}Add</button></div>
      <p class="text-body-small text-muted-foreground">${meta([it.displayType || it.type, dok(it) ? 'DOK ' + dok(it) : '', plural(pts(it), 'point')])}</p><p class="text-body-small ibd-why"><span class="ibd-dot" aria-hidden="true"></span><span>${esc(why)}</span></p></li>`).join('');
    const cov = coverage(list);
    return `<div class="ibd-backdrop" data-ibd-toggle aria-hidden="true"></div><section class="card ibd-panel" id="ibd-panel" role="dialog" aria-modal="false" aria-labelledby="ibd-title">
      <header class="ibd-head"><div><h2 class="text-body-base font-semibold" id="ibd-title">Your selection</h2><p class="text-body-base text-muted-foreground">${meta([plural(list.length, 'item'), plural(total, 'point'), '~' + mins(list) + ' min', stds.join(', ')])}</p></div>
        <div class="ibd-head-acts"><button type="button" class="btn btn-link ibd-clear" data-ibd-clear>Clear</button><button type="button" class="btn btn-secondary btn-icon" data-ibd-toggle aria-expanded="true" aria-label="Close your selection">${svg(I.down)}</button>${createBtn(list, '')}</div></header>
      <div class="ibd-cols"><section class="ibd-col" aria-labelledby="ibd-in"><h3 class="text-body-small font-semibold ibd-kicker" id="ibd-in">In your test</h3><ol class="ibd-rows">${rows}</ol></section>
        <section class="ibd-col ibd-col-sug" aria-labelledby="ibd-sug"><div class="ibd-kick-row"><h3 class="text-body-small font-semibold ibd-kicker" id="ibd-sug">Suggested for your intent</h3>${sug.total ? `<span class="text-body-base text-muted-foreground">${sug.picks.length} of ${sug.total}</span>` : ''}</div>
          ${cards ? `<ul class="ibd-sugs">${cards}</ul>` : '<p class="text-body-base text-muted-foreground">Nothing more to suggest for this intent.</p>'}
          ${cov.length ? `<div class="ibd-cov"><p class="text-body-base text-muted-foreground">Intent coverage</p><ul class="ibd-cov-list">${cov.map(c => c.ok ? `<li class="badge badge-secondary ibd-cov-ok">${svg(I.check)}${esc(c.name)}</li>` : `<li class="badge ibd-cov-gap">${esc(c.name)}<span class="ibd-sep">${c.n ? plural(c.n, 'item') + ', add more' : 'not covered yet'}</span></li>`).join('')}</ul></div>` : ''}</section></div></section>`;
  }

  /* 20 Dec (designer): Create test sits in the dock, closed and open, so the page header has no copy of it. */
  const createBtn = (list, cls) => `<button type="button" class="btn ${cls} ibd-go" data-bulk-start>Create test with ${plural(list.length, 'item')}${svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>')}</button>`;
  function headButton(list) {
    const head = document.querySelector('main h1')?.parentElement;
    let b = document.querySelector('.ibd-create');
    if (true) { b?.remove(); return; }
    if (!head) return;
    const label = `Create test with ${plural(list.length, 'item')}`;
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-lg ibd-create'; b.setAttribute('data-bulk-start', ''); head.append(b); head.classList.add('ibd-head-row'); }
    if (b.textContent !== label) b.textContent = label;
  }

  function render() {
    const api = window.capItemDock; if (!api) return;
    const list = api.items(), mine = /[?&]view=(create|mine)/.test(location.search) && /view=create/.test(location.search);
    let host = document.getElementById('ibd-host');
    document.documentElement.toggleAttribute('data-ibd', !!list.length && !mine);
    if (!list.length || mine) { host?.remove(); headButton([]); open = false; return; }
    const sug = suggestions(list), next = JSON.stringify([open, list.map(it => it.id), sug.picks.map(p => p.it.id)]);
    headButton(list);
    if (host && next === sig) return;
    sig = next;
    if (!host) { host = document.createElement('div'); host.id = 'ibd-host'; host.className = 'theme-assessments'; document.body.append(host); }
    const had = document.activeElement?.dataset?.ibdToggle !== undefined ? 'toggle' : '';
    host.innerHTML = open ? panel(list, sug) : pill(list, sug);
    if (had) host.querySelector(open ? '.ibd-head-acts [data-ibd-toggle]' : '[data-ibd-toggle]')?.focus();
  }

  // 21 Dec (person): the open panel slides down and fades out before it closes; opening slides up (CSS).
  let closing = false;
  const close = focus => {
    const host = document.getElementById('ibd-host');
    const done = () => { closing = false; host?.classList.remove('is-closing'); open = false; sig = ''; render(); if (focus) document.querySelector('[data-ibd-toggle]')?.focus(); };
    if (!host?.querySelector('.ibd-panel') || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    if (closing) return; closing = true; host.classList.add('is-closing'); setTimeout(done, 200);
  };
  document.addEventListener('click', e => {
    const api = window.capItemDock; if (!api || !e.target.closest('#ibd-host')) return;
    if (e.target.closest('[data-ibd-toggle]')) { if (open) close(); else { open = true; sig = ''; render(); } return; }
    const rm = e.target.closest('[data-ibd-remove]'); if (rm) { api.set({ibBulkIds: (api.state().ibBulkIds || []).filter(id => id !== rm.dataset.ibdRemove)}); setTimeout(render); return; }
    const add = e.target.closest('[data-ibd-add]'); if (add) { api.set({ibBulkIds: [...(api.state().ibBulkIds || []), add.dataset.ibdAdd]}); setTimeout(render); return; }
    if (e.target.closest('[data-ibd-clear]')) { api.set({ibBulkIds: []}); open = false; setTimeout(render); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(true); });
  // Drag a row to change the order of the test.
  document.addEventListener('dragstart', e => { const r = e.target.closest?.('.ibd-row'); if (r) { dragId = r.dataset.ibdId; e.dataTransfer.effectAllowed = 'move'; } });
  document.addEventListener('dragover', e => { if (dragId && e.target.closest?.('.ibd-row')) e.preventDefault(); });
  document.addEventListener('drop', e => {
    const r = e.target.closest?.('.ibd-row'), api = window.capItemDock; if (!dragId || !r || !api) return; e.preventDefault();
    const ids = [...(api.state().ibBulkIds || [])], from = ids.indexOf(dragId), to = ids.indexOf(r.dataset.ibdId); dragId = null;
    if (from < 0 || to < 0 || from === to) return; ids.splice(to, 0, ids.splice(from, 1)[0]); api.set({ibBulkIds: ids}); setTimeout(render);
  });
  document.addEventListener('dragend', () => { dragId = null; });

  try { sessionStorage.removeItem('capItemsBookletBackV1'); } catch {}
  const start = () => { render(); new MutationObserver(() => render()).observe(document.body, {childList: true, subtree: true, characterData: true}); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
