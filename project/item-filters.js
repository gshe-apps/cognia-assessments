/* Add your items (CAP-T05-*), 24 Nov: the left side starts with three group cards, each counting its banks.
   Choosing groups shows the search, the filters (with those groups applied) and the items; with no group
   applied, the group cards show again.
   The search bar only searches the item list, and the filter icon
   opens a Filters modal (item bank, grade, subject, DOK, standards, type). Applied filters show as chips
   under the search. This replaces the item bank picker and the filter popover built by combined-create.js;
   the list itself is still filtered by client-connected-feedback.js, through window.capBuilderBankMatch.
   Within a filter any ticked value matches; across filters every filter must match. */
(() => {
  const FOLDER = '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const FUNNEL = '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>';
  const X = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
  const CATEGORIES = [
    { key: 'bank', label: 'Item bank' },
    { key: 'grade', label: 'Grade' },
    { key: 'subject', label: 'Subject' },
    { key: 'dok', label: 'DOK' },
    { key: 'standard', label: 'Standards' },
    { key: 'type', label: 'Type' },
  ];
  const BANKS = { cognia: 'Cognia banks', teacher: 'My banks', specialist: 'Content specialist banks' };
  const NOTES = { bank: 'Select which item banks to include in your results.', grade: 'Select the grades to include.', subject: 'Select the subjects to include.', dok: 'Select the depth of knowledge levels to include.', standard: 'Select the standards to include.', type: 'Select the item types to include.' };
  const SUBJECTS = { Mathematics: 'Mathematics', English: 'English language arts' };
  const label = (key, value) => key === 'bank' ? BANKS[value] || value : key === 'grade' ? 'Grade ' + value : key === 'subject' ? SUBJECTS[value] || value : key === 'dok' ? 'DOK ' + value : value;
  const empty = () => Object.fromEntries(CATEGORIES.map(({ key }) => [key, []]));
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };

  const rows = () => [...document.querySelectorAll('#libraryList .question-card')];
  function valuesOf(row) {
    const context = window.capBuilderBankContext?.(row) || {};
    const type = row.querySelector('.uc-bank-tags .tiny, .row .tiny')?.textContent.trim() || '';
    return {
      bank: [row.dataset.itemBank].filter(Boolean),
      grade: (context.grades?.length ? context.grades : [context.grade]).filter(Boolean).map(String),
      subject: [context.subject].filter(Boolean),
      dok: [row.dataset.bankDok].filter(Boolean),
      standard: [row.dataset.bankStandard].filter(Boolean),
      type: [type].filter(Boolean),
    };
  }
  const matches = (values, filters, skip) => CATEGORIES.every(({ key }) => key === skip || !filters[key].length || values[key].some((v) => filters[key].includes(v)));

  let mounted = false;
  function mount() {
    if (mounted) return;
    const page = document.querySelector('main > .page.uc-page');
    const library = page?.querySelector('.library');
    const search = library?.querySelector('#search');
    const toolbar = library?.querySelector('.uc-bank-toolbar');
    if (!search || !toolbar || !window.capBuilderBankContext || !rows().length) return;
    const model = read('cogniaAssessmentTestsV1');
    const test = model?.tests?.find((t) => t.id === model.active) || model?.tests?.[0];
    if (!test) return;
    mounted = true;

    // Defaults follow the test details: its grades, subjects and standard. The bank comes from the cards.
    const scopeOf = (t) => ({ grade: (t.grades?.length ? t.grades : [t.grade]).filter(Boolean).map(String), subject: (t.subjects?.length ? t.subjects : [t.subject]).filter(Boolean), standard: [t.standard].filter(Boolean) });
    const defaults = (t) => ({ ...empty(), ...scopeOf(t) });
    const storeKey = 'cogniaBuilderFiltersV2:' + test.id;
    let scope = JSON.stringify(scopeOf(test));
    let applied;
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey));
      if (saved?.scope === scope) applied = { ...empty(), ...saved.filters };
    } catch {}
    applied ||= defaults(test);
    const persist = () => { try { sessionStorage.setItem(storeKey, JSON.stringify({ scope, filters: applied })); } catch {} };

    // The search bar, on its own, with the filter icon beside it; applied filters as chips below.
    const searchBox = search.closest('.search');
    library.querySelector('.uc-bank-field')?.remove();
    toolbar.querySelector('.uc-item-summary')?.remove();
    const bar = document.createElement('div');
    bar.className = 'uc-filter-bar';
    // 2 Dec: an outline Filters button with its label (not an icon on its own).
    // 2 Dec (later): a white folder button, no outline; the filters drop down under the search bar and float over the items.
    bar.innerHTML = `<button type="button" class="btn btn-ghost btn-icon uc-filter-button" aria-haspopup="dialog" aria-expanded="false" aria-label="Filters">${icon(FOLDER)}</button>`;
    bar.prepend(searchBox);
    search.placeholder = 'Search items';
    search.setAttribute('aria-label', 'Search items');
    const chips = document.createElement('div');
    chips.className = 'uc-filter-applied';
    chips.innerHTML = '<div class="chip-list" role="group" aria-label="Applied filters"></div><button type="button" class="btn btn-ghost btn-sm" data-clear-filters>Clear all</button>';
    // 2 Dec: how many items match, under the chips.
    toolbar.before(bar, chips);
    const filterButton = bar.querySelector('.uc-filter-button');
    // 2 Dec: each item row reads Subject | points above the question, with a chevron; on hover or focus the chevron
    // gives way to Preview and Add.
    function decorateRows() {
      rows().forEach((row) => {
        if (row.classList.contains('ucr')) return;
        row.classList.add('ucr');
        const subject = valuesOf(row).subject[0];
        const points = (row.querySelector('.qmeta')?.textContent.match(/(\d+)\s*points?/i) || [])[1] || '1';
        const eyebrow = document.createElement('p');
        eyebrow.className = 'ucr-eyebrow text-body-small text-muted-foreground';
        eyebrow.innerHTML = `${subject ? `<span>${esc(label('subject', subject))}</span><span class="ucr-sep" aria-hidden="true"></span>` : ''}<span>${points} ${points === '1' ? 'point' : 'points'}</span>`;
        row.prepend(eyebrow);
        const preview = row.querySelector('[data-item-preview]');
        preview?.classList.add('ucr-preview');
        row.querySelector('[data-item-state]')?.classList.add('ucr-add');
      });
    }
    new MutationObserver(() => decorateRows()).observe(library, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    decorateRows();

    // 24 Nov: the teacher first chooses a group (Cognia, My banks, Content specialist). Each card counts the
    // banks in it, and the chosen groups open the item list with them applied as the Item bank filter.
    const GROUP_CARDS = [
      { value: 'cognia', icon: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>', text: 'Ready-made banks from Cognia, aligned to standards.' },
      { value: 'teacher', icon: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', text: 'Banks you have created or saved.' },
      { value: 'specialist', icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>', text: 'Banks shared by your content specialists.' },
    ];
    // Sample item banks (teacher-bank-samples.js): five Grade 5 Mathematics banks holding 50 items.
    const ITEM_BANKS = window.capItemBanks || [];
    const banksIn = (group) => ITEM_BANKS.filter((b) => b.group === group);
    // 24 Nov (later): the group cards open in a modal on arriving at Add your items, with one Continue button.
    // Closing it without a choice shows every item; the Item bank filter can still be set from Filters.
    const choice = document.createElement('dialog');
    choice.className = 'dialog uc-bank-choice uc-bank-dialog';
    choice.setAttribute('aria-labelledby', 'uc-bank-choice-title');
    // 25 Nov: a group is required, so there is no close button, and Escape or a backdrop click does nothing
    // (role="alertdialog" stops the plugin's backdrop close).
    choice.setAttribute('role', 'alertdialog');
    choice.addEventListener('cancel', (event) => event.preventDefault());
    page.append(choice);
    let groupDone = false;
    let pickedGroups = [];
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    function drawCards() {
      choice.innerHTML = `<div class="dialog-header"><h2 class="dialog-title" id="uc-bank-choice-title">Choose a group</h2><span class="sr-only" data-picked-count aria-live="polite"></span></div>
        <div class="dialog-body"><ul class="dialog-list uc-bank-list" role="group" aria-labelledby="uc-bank-choice-title">${GROUP_CARDS.map((card) => {
          const n = banksIn(card.value).length;
          return `<li><label class="dialog-list-item">${icon(card.icon).replace('<svg', '<svg class="icon icon-theme"')}<span class="uc-bank-list-text"><span class="text-body-small font-semibold">${esc(label('bank', card.value))}</span><span class="text-body-small text-muted-foreground">${esc(card.text)}</span><span class="badge badge-secondary">${plural(n, 'bank')}</span></span><input class="checkbox checkbox-circle" type="checkbox" value="${card.value}" data-pick-group ${pickedGroups.includes(card.value) ? 'checked' : ''} aria-describedby="uc-group-desc-${card.value}"><span class="sr-only" id="uc-group-desc-${card.value}">${plural(n, 'bank')}</span></label></li>`;
        }).join('')}</ul></div>
        <div class="dialog-footer"><button type="button" class="btn btn-lg" data-show-items>Continue</button></div>`;
      drawShow();
    }
    function drawShow() {
      const n = pickedGroups.reduce((sum, g) => sum + banksIn(g).length, 0);
      const show = choice.querySelector('[data-show-items]');
      show.disabled = !pickedGroups.length;
      choice.querySelector('[data-picked-count]').textContent = pickedGroups.length ? `${pickedGroups.length} selected` : '';
    }
    choice.addEventListener('change', (event) => {
      const box = event.target.closest('[data-pick-group]');
      if (!box) return;
      pickedGroups = GROUP_CARDS.map((c) => c.value).filter((v) => (v === box.value ? box.checked : pickedGroups.includes(v)));
      drawShow();
    });
    // The chosen groups go straight to the item list as the Item bank filter.
    choice.addEventListener('click', (event) => {
      if (!event.target.closest('[data-show-items]') || !pickedGroups.length) return;
      applied.bank = [...pickedGroups];
      pickedGroups = [];
      groupDone = true;
      choice.close();
      run();
      // Keep keyboard users in place without putting the cursor in the search box.
      library.tabIndex = -1;
      library.focus({ preventScroll: true });
    });
    // Closing without Continue (X or Escape) shows every item.
    choice.addEventListener('close', () => {
      if (!groupDone) { groupDone = true; pickedGroups = []; run(); }
      // Keep keyboard users in place without opening the Filters tooltip or the search box.
      library.tabIndex = -1;
      library.focus({ preventScroll: true });
    });
    function openGroups() {
      // 1 Dec: the Choose a group pop-up no longer opens. The Item bank filter in Filters does the same job,
      // so Add your items opens straight on the full item list.
      return;
      if (groupDone || applied.bank.length || choice.open) return;
      if (library.closest('[hidden]') || page.classList.contains('uc-locked') || document.querySelector('dialog[open]')) return;
      drawCards();
      // 25 Nov: open with focus on the dialog itself, not the first card, so no card shows a focus ring on open.
      // Tab still moves straight to the first card's checkbox.
      choice.tabIndex = -1;
      choice.showModal();
      choice.focus({ preventScroll: true, focusVisible: false });
    }
    new MutationObserver(openGroups).observe(library, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(openGroups).observe(page, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('close', () => setTimeout(openGroups), true);

    function run() {
      setTimeout(openGroups);
      window.capBuilderBankMatch = (row) => matches(valuesOf(row), applied);
      window.capFilterBuilderQuestions?.();
      const hint = library.querySelector('[data-bank-empty-hint]');
      if (hint) hint.textContent = 'Try another search, or change the filters.';
      const active = CATEGORIES.flatMap(({ key }) => applied[key].map((value) => ({ key, value })));
      chips.hidden = !active.length;
      if (!active.length) expanded = false;
      drawChips(active);
      filterButton.toggleAttribute('data-filters-active', active.length > 0);
      filterButton.setAttribute('aria-label', active.length ? `Filters (${active.length} applied)` : 'Filters');
      persist();
    }
    // 27 Nov: the chips stay on one row. When they would wrap, the ones that fit show with a "+X more" button;
    // it opens every chip, with "Show less" at the end to go back to one row.
    let expanded = false, shownChips = [];
    const chipHtml = ({ key, value }) => `<span class="chip" role="listitem">${esc(label(key, value))}<button type="button" class="chip-remove" data-remove="${esc(key)}" data-value="${esc(value)}" aria-label="Remove filter: ${esc(label(key, value))}">${icon(X)}</button></span>`;
    function drawChips(active = shownChips) {
      shownChips = active;
      const list = chips.querySelector('.chip-list');
      list.innerHTML = active.map(chipHtml).join('');
      list.removeAttribute('data-collapsed');
      if (chips.hidden || active.length < 2) return;
      const chipsNow = [...list.children];
      const wraps = chipsNow[chipsNow.length - 1].offsetTop > chipsNow[0].offsetTop;
      if (!wraps) { expanded = false; return; }
      if (expanded) { list.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-ghost btn-sm" data-less-chips>Show less</button>'); return; }
      // One row: as many chips as fit, then "+X more".
      list.setAttribute('data-collapsed', '');
      list.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-ghost btn-sm" data-more-chips aria-expanded="false"></button>');
      const more = list.querySelector('[data-more-chips]');
      const room = list.clientWidth, fits = (el) => el.offsetLeft + el.offsetWidth <= room;
      let shown = active.length;
      for (;;) {
       more.textContent = `+${active.length - shown} more`;
       if (shown < active.length && (shown === 1 || fits(more))) break;
       list.querySelectorAll('.chip')[shown - 1].remove();
       shown--;
      }
    }
    let chipTimer = 0;
    window.addEventListener('resize', () => { clearTimeout(chipTimer); chipTimer = setTimeout(() => drawChips(), 100); });
    chips.addEventListener('click', (event) => {
      if (event.target.closest('[data-more-chips]')) {
        const seen = chips.querySelectorAll('.chip-list .chip').length;
        expanded = true; drawChips();
        chips.querySelectorAll('.chip-list .chip-remove')[seen]?.focus();   // the first chip that was hidden
        return;
      }
      if (event.target.closest('[data-less-chips]')) { expanded = false; drawChips(); chips.querySelector('[data-more-chips]')?.focus(); return; }
      const remove = event.target.closest('[data-remove]');
      if (remove) {
        const index = [...chips.querySelectorAll('[data-remove]')].indexOf(remove);
        applied[remove.dataset.remove] = applied[remove.dataset.remove].filter((v) => v !== remove.dataset.value);
        run();
        const left = chips.querySelectorAll('[data-remove]');
        (left[Math.min(index, left.length - 1)] || chips.querySelector('[data-more-chips]') || filterButton).focus();
        return;
      }
      if (event.target.closest('[data-clear-filters]')) { applied = empty(); run(); filterButton.focus(); }
    });

    // Filters modal: filters on the left, the chosen filter's values (with item counts) on the right.
    const dialog = document.createElement('dialog');
    dialog.className = 'dialog uc-filters-dialog uc-filters-float';
    dialog.setAttribute('aria-labelledby', 'uc-filters-title');
    dialog.innerHTML = `
      <div class="uc-filters-top">${icon(FOLDER)}<h2 class="text-body-base font-semibold" id="uc-filters-title" data-float-title>Item banks</h2><span class="text-body-small text-muted-foreground" data-selected aria-live="polite"></span></div>
      <div class="uc-filters-body">
        <nav class="uc-filters-nav" aria-label="Filter by" data-nav></nav>
        <section class="uc-filters-panel" aria-labelledby="uc-filters-panel-title">
          <div class="uc-filters-head"><h3 class="text-body-base font-semibold" id="uc-filters-panel-title" data-panel-title></h3><p class="text-body-small text-muted-foreground" data-panel-note></p></div>
          <fieldset class="uc-filters-options" data-options><legend class="sr-only" data-panel-legend></legend></fieldset>
        </section>
      </div>
      <div class="uc-filters-footer">
        <button type="button" class="btn btn-ghost" data-reset>Clear</button>
        <button type="button" class="btn btn-outline" data-cancel>Cancel</button>
        <button type="button" class="btn" data-apply>Apply</button>
      </div>`;
    bar.append(dialog);
    const closeFloat = () => { if (dialog.open) dialog.close(); };
    document.addEventListener('pointerdown', (event) => { if (dialog.open && !dialog.contains(event.target) && !filterButton.contains(event.target)) closeFloat(); });
    dialog.addEventListener('keydown', (event) => { if (event.key === 'Escape') { event.preventDefault(); closeFloat(); } });
    let draft;
    let current = 'bank';
    const allRows = () => rows().map((row) => ({ id: row.dataset.bankId, values: valuesOf(row) }));
    const countFor = (all, value) => new Set(all.filter((r) => r.values[current].includes(value) && matches(r.values, draft, current)).map((r) => r.id)).size;
    const countText = (n) => `${n} ${n === 1 ? 'item' : 'items'}`;
    function drawNav() {
      dialog.querySelector('[data-nav]').innerHTML = CATEGORIES.map(({ key, label: text }) => `<button type="button" class="uc-filters-nav-item" data-category="${key}" aria-current="${key === current}"><span>${esc(text)}</span>${draft[key].length ? `<span class="badge badge-secondary">${draft[key].length}</span>` : ''}</button>`).join('');
    }
    function drawModal() {
      const all = allRows();
      drawNav();
      const category = CATEGORIES.find((c) => c.key === current);
      dialog.querySelector('[data-panel-title]').textContent = category.label;
      dialog.querySelector('[data-float-title]').textContent = current === 'bank' ? 'Item banks' : category.label;
      dialog.querySelector('[data-selected]').textContent = draft[current].length ? `${draft[current].length} selected` : '';
      // 1 Dec: a one-line description under the heading, as on the Items page's Filters pop-up.
      dialog.querySelector('[data-panel-note]').textContent = NOTES[current] || '';
      dialog.querySelector('[data-panel-legend]').textContent = category.label;
      // Every value found in the item list, plus any already ticked, with how many items it would show.
      const values = [...new Set([...all.flatMap((r) => r.values[current]), ...draft[current]])].sort((a, b) => label(current, a).localeCompare(label(current, b), undefined, { numeric: true }));
      const options = dialog.querySelector('[data-options]');
      options.querySelectorAll('label').forEach((el) => el.remove());
      options.insertAdjacentHTML('beforeend', values.map((value) => {
        return `<label class="check uc-filters-option">${current === 'bank' ? icon(FOLDER).replace('<svg', '<svg class="icon uc-filters-option-icon"') : ''}<input class="checkbox" type="checkbox" value="${esc(value)}" ${draft[current].includes(value) ? 'checked' : ''}><span class="uc-filters-option-label">${esc(label(current, value))}</span><span class="uc-filters-count text-body-small text-muted-foreground">${countText(countFor(all, value))}</span></label>`;
      }).join(''));
    }
    filterButton.addEventListener('click', () => {
      if (dialog.open) { closeFloat(); return; }
      draft = JSON.parse(JSON.stringify(applied));
      drawModal();
      dialog.show();
      filterButton.setAttribute('aria-expanded', 'true');
      dialog.querySelector('[aria-current="true"]').focus();
    });
    dialog.addEventListener('click', (event) => {
      const nav = event.target.closest('[data-category]');
      if (nav) { current = nav.dataset.category; drawModal(); dialog.querySelector(`[data-category="${current}"]`).focus(); return; }
      if (event.target.closest('[data-reset]')) { draft = empty(); drawModal(); return; }
      if (event.target.closest('[data-cancel], .dialog-close')) { dialog.close(); return; }
      if (event.target.closest('[data-apply]')) { applied = draft; run(); dialog.close(); }
    });
    dialog.addEventListener('change', (event) => {
      const box = event.target.closest('[data-options] input');
      if (!box) return;
      draft[current] = box.checked ? [...draft[current], box.value] : draft[current].filter((v) => v !== box.value);
      drawNav();
      dialog.querySelector('[data-selected]').textContent = draft[current].length ? `${draft[current].length} selected` : '';
      const all = allRows();
      dialog.querySelectorAll('[data-options] label').forEach((option) => {
        option.querySelector('.uc-filters-count').textContent = countText(countFor(all, option.querySelector('input').value));
      });
    });
    dialog.addEventListener('close', () => { filterButton.setAttribute('aria-expanded', 'false'); filterButton.focus(); });

    // When the test details change (grades, subjects, standard), the filters start again from them.
    document.addEventListener('close', (event) => {
      if (!event.target.matches?.('.cap-setup-modal')) return;
      const next = read('cogniaAssessmentTestsV1');
      const t = next?.tests?.find((x) => x.id === next.active) || next?.tests?.[0];
      if (!t || JSON.stringify(scopeOf(t)) === scope) return;
      scope = JSON.stringify(scopeOf(t));
      applied = { ...defaults(t), bank: applied.bank };
      run();
    }, true);

    run();
  }

  const observer = new MutationObserver(() => { mount(); if (mounted) observer.disconnect(); });
  const start = () => { mount(); if (!mounted) observer.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
