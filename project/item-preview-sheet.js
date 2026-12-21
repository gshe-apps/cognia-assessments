/* Item preview slide-out for the educator Items page (17 Dec 2026).
   window.capOpenItemPreview(item, triggerEl) opens a right-hand dialog.dialog.sheet with the whole item.
   `item` is an item object from item-bank-data.js (or its id). "Add to test" dispatches
   `cap:item-toggle` on document with {detail:{id}}; a listener may set event.detail.selected to the new state.
   Shared classes only; layout lives in educator.css under "17 Dec 2026: Item preview slide-out". */
(function () {
  'use strict';
  const ICON = {
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    minus: '<path d="M5 12h14"/>'
  };
  const svg = (name) => '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[name] + '</svg>';
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const has = (v) => v != null && String(v).trim() !== '' && !(Array.isArray(v) && !v.length);

  let dialog = null, current = null, trigger = null, selected = false;

  function lookup(item) {
    if (item && typeof item === 'object') return item;
    const all = typeof window.capItemBankData === 'function' ? window.capItemBankData() : [];
    return all.find((x) => x.id === item) || null;
  }
  function typeName(it) {
    const t = it.typeName || it.type || '';
    return t === 'Text' ? 'Short answer' : t;
  }
  function dokOf(it) {
    const raw = it.dok != null ? it.dok : String(it.req || '').match(/depth of knowledge\s+(\d+)/i)?.[1];
    if (has(raw)) return 'DOK ' + String(raw).replace(/^DOK\s*/i, '');
    const est = window.capItemQuality?.dokOf?.(it);
    return has(est) ? 'DOK ' + est : '';
  }
  function correctSet(it) {
    const c = it.correct != null ? it.correct : it.answer;
    const list = Array.isArray(c) ? c : (c == null ? [] : [c]);
    const opts = it.opts || it.options || [];
    return new Set(list.map((v) => (typeof v === 'number' ? v : opts.indexOf(v))).filter((i) => i >= 0));
  }

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'dialog sheet item-preview-sheet theme-assessments';
    dialog.id = 'item-preview-sheet';
    dialog.setAttribute('aria-labelledby', 'ips-label ips-title');
    dialog.setAttribute('aria-describedby', 'ips-type');
    dialog.innerHTML =
      '<div class="dialog-header">' +
        '<h2 class="dialog-title"><span class="sr-only" id="ips-label">Item preview,</span> <span id="ips-title"></span></h2>' +
        '<button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close item preview">' + svg('x') + '</button>' +
        '<p class="dialog-description" id="ips-type"></p>' +
      '</div>' +
      '<div class="dialog-body ips-body"></div>' +
      '<div class="dialog-footer">' +
        '<button class="btn btn-ghost btn-lg" type="button" data-ips-close>Close</button>' +
        '<button class="btn btn-lg" type="button" data-ips-toggle></button>' +
      '</div>';
    document.body.append(dialog);
    dialog.querySelector('[data-ips-close]').addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-ips-toggle]').addEventListener('click', toggle);
    const restore = () => {
      const t = trigger; trigger = null;
      if (t && t.isConnected && typeof t.focus === 'function') t.focus();
    };
    // close() runs restore at once (the shared close button and backdrop call it); Esc goes through the close event.
    const nativeClose = dialog.close.bind(dialog);
    dialog.close = (value) => { nativeClose(value); restore(); };
    dialog.addEventListener('close', restore);
  }

  function renderToggle() {
    const b = dialog.querySelector('[data-ips-toggle]');
    b.innerHTML = selected ? svg('minus') + 'Remove from test' : svg('plus') + 'Add to test';
    b.setAttribute('aria-pressed', selected ? 'true' : 'false');
  }

  function toggle() {
    if (!current) return;
    const detail = { id: current.id };
    document.dispatchEvent(new CustomEvent('cap:item-toggle', { detail: detail, bubbles: true }));
    selected = typeof detail.selected === 'boolean' ? detail.selected : !selected;
    renderToggle();
  }

  function render(it) {
    const std = it.std || it.standard || '';
    const type = typeName(it);
    dialog.querySelector('#ips-title').textContent = std || 'Item';
    dialog.querySelector('#ips-type').textContent = type || 'Item';

    const dok = dokOf(it);
    const meta = [];
    if (has(it.grade)) meta.push('<span>Grade ' + esc(it.grade) + '</span>');
    if (has(it.subject)) meta.push('<span>' + esc(it.subject) + '</span>');
    const metaRow = meta.join('<span class="separator separator-vertical" aria-hidden="true"></span>');

    const stem = it.stem || it.prompt || it.question || '';
    let html =
      '<section class="card card-themed ips-question" aria-labelledby="ips-q-label">' +
        '<div class="card-content ips-stack">' +
          '<h3 class="sr-only" id="ips-q-label">Question</h3>' +
          '<p class="text-body-base">' + (has(stem) ? esc(stem) : 'This item has no question text yet.') + '</p>' +
          ((metaRow || dok) ? '<div class="ips-meta text-body-small">' + metaRow + (dok ? '<span class="badge badge-secondary">' + esc(dok) + '</span>' : '') + '</div>' : '') +
        '</div>' +
      '</section>';

    const opts = it.opts || it.options || [];
    if (opts.length) {
      const right = correctSet(it);
      html += '<section class="ips-stack" aria-labelledby="ips-opt-label"><h3 class="text-body-small font-semibold" id="ips-opt-label">Answer options</h3>' +
        '<ul class="dialog-list ips-options">' + opts.map((o, i) => {
          const ok = right.has(i);
          return '<li class="ips-option">' +
            '<span class="badge badge-outline" aria-hidden="true">' + String.fromCharCode(65 + i) + '</span>' +
            '<span class="ips-option-text">' + esc(typeof o === 'object' ? (o.text || o.label || '') : o) + '</span>' +
            (ok ? '<span class="badge badge-success">' + svg('check') + 'Correct</span>' : '') +
          '</li>';
        }).join('') + '</ul></section>';
    } else if (has(it.sample)) {
      html += '<section class="card ips-detail" aria-labelledby="ips-sample-label"><div class="card-content ips-stack">' +
        '<h3 class="text-body-small font-semibold" id="ips-sample-label">Sample answer</h3><p class="text-body-small">' + esc(it.sample) + '</p></div></section>';
    }

    const rows = [];
    if (has(it.req)) rows.push(['Standard', esc(it.req)]);
    const skills = it.skills || (it.skill ? [it.skill] : []);
    if (has(skills)) rows.push(['Skills assessed', esc([].concat(skills).join(', '))]);
    if (has(it.why)) rows.push(['What it shows', esc(it.why)]);
    if (has(it.rationale)) rows.push(['Rationale', esc(it.rationale)]);
    if (has(it.rate)) rows.push(['Success rate', esc(it.rate) + '% of learners answer correctly']);
    if (has(it.status)) rows.push(['Status', esc(it.status)]);
    if (rows.length) {
      html += '<section class="card ips-detail" aria-labelledby="ips-about-label"><div class="card-content ips-stack">' +
        '<h3 class="text-body-small font-semibold" id="ips-about-label">About this item</h3><dl class="ips-dl">' +
        rows.map((r) => '<div><dt class="text-body-small text-muted-foreground">' + r[0] + '</dt><dd class="text-body-small">' + r[1] + '</dd></div>').join('') +
        '</dl></div></section>';
    }
    const body = dialog.querySelector('.ips-body');
    body.innerHTML = html;
    body.scrollTop = 0;
  }

  window.capOpenItemPreview = function (item, triggerEl) {
    const it = lookup(item);
    if (!it) return null;
    if (!dialog) build();
    current = it;
    selected = !!it.selected;
    trigger = triggerEl || document.activeElement;
    render(it);
    renderToggle();
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.dialog-close').focus();
    return dialog;
  };
})();
