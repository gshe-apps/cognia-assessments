/* 18 Dec 2026: date and time pickers in the Cognia style (Date Picker = Popover + Calendar, components.md).
   capPicker.field({kind, field, label, value, end, disabled}) returns the markup: a filled trigger with no border showing the value,
   a .popover (opened, closed on Escape and outside click by cognia-components.js) and a hidden input[data-field]
   holding the value (YYYY-MM-DD or HH:MM). Choosing writes the input and fires 'input', so the screen's own handler
   saves it. The time picker uses the same calendar cells: hours, then minutes in 5-minute steps, or a typed HH:MM. */
(() => {
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
 const svg = p => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
 const ICON = {
  date: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  time: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  chev: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>'
 };
 const TZ = 'Africa/Johannesburg';
 const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
 const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
 const parseDay = v => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? new Date(v + 'T12:00:00') : null);
 const show = (kind, v) => kind === 'date'
  ? (parseDay(v) ? parseDay(v).toLocaleDateString('en-GB', {day: '2-digit', month: 'long', year: 'numeric'}) : 'Select date')
  : (/^\d{2}:\d{2}$/.test(v || '') ? v : 'Select time');
 const parseTime = t => { const m = String(t).trim().match(/^(\d{1,2})[:.h]?(\d{2})$/); if (!m) return ''; const h = +m[1], n = +m[2]; return h < 24 && n < 60 ? `${String(h).padStart(2, '0')}:${String(n).padStart(2, '0')}` : ''; };
 let uid = 0;

 function field({kind, field, label, value = '', end = false, disabled = false}) {
  const id = 'dtp-' + (++uid);
  return `<div class="popover-wrap dt-field${end ? ' popover-end' : ''}" data-dt="${kind}">
   <button type="button" class="btn btn-secondary btn-lg date-picker-trigger dt-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}" ${disabled ? 'disabled' : ''}>
    ${svg(ICON[kind])}<span class="dt-label text-body-small text-muted-foreground" id="${id}-label">${esc(label)}</span><span class="dt-value text-body-base font-semibold" data-dt-value data-schedule-value="${esc(field)}">${esc(show(kind, value))}</span><span class="dt-chev">${svg(ICON.chev)}</span>
   </button>
   <div class="popover dt-pop" id="${id}" role="dialog" aria-labelledby="${id}-label" hidden></div>
   <input type="hidden" data-field="${esc(field)}" value="${esc(value)}">
  </div>`;
 }

 const wrapOf = el => el.closest('.dt-field');
 const inputOf = w => w.querySelector(':scope > input[data-field]');
 function set(w, v) {
  const input = inputOf(w);
  input.value = v;
  w.querySelector('[data-dt-value]').textContent = show(w.dataset.dt, v);
  input.dispatchEvent(new Event('input', {bubbles: true}));
 }
 function close(w) {
  const pop = w.querySelector(':scope > .popover'), trigger = w.querySelector(':scope > .dt-trigger');
  pop.hidden = true; trigger.setAttribute('aria-expanded', 'false'); trigger.focus();
 }

 function drawDate(w) {
  const value = inputOf(w).value, now = today();
  const view = w.dataset.view ? new Date(w.dataset.view + '-01T12:00:00') : (parseDay(value) || parseDay(now));
  const first = new Date(view.getFullYear(), view.getMonth(), 1, 12), lead = (first.getDay() + 6) % 7;
  const days = Array.from({length: 42}, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - lead + i, 12));
  const focusDay = value && parseDay(value)?.getMonth() === view.getMonth() ? value : (now.slice(0, 7) === iso(view).slice(0, 7) ? now : iso(first));
  const caption = view.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'});
  w.dataset.view = iso(view).slice(0, 7);
  w.querySelector('.dt-pop').innerHTML = `<div class="calendar">
   <div class="calendar-header"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-dt-month="-1" aria-label="Previous month">${svg(ICON.left)}</button>
    <span class="calendar-caption" aria-live="polite">${caption}</span>
    <button type="button" class="btn btn-ghost btn-icon btn-sm" data-dt-month="1" aria-label="Next month">${svg(ICON.right)}</button></div>
   <div class="calendar-grid" role="grid" aria-label="${caption}">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d, i) => `<span class="calendar-weekday" role="columnheader" aria-label="${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i]}">${d}</span>`).join('')}
    ${days.map(d => { const v = iso(d); return `<button type="button" class="calendar-day${d.getMonth() !== view.getMonth() ? ' is-outside' : ''}${v === now ? ' is-today' : ''}" data-dt-day="${v}" aria-label="${d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}${v === now ? ', today' : ''}" aria-selected="${v === value}" tabindex="${v === focusDay ? 0 : -1}">${d.getDate()}</button>`; }).join('')}</div></div>`;
 }

 function drawTime(w, error = '') {
  const value = inputOf(w).value, [h, m] = value ? value.split(':') : ['', ''];
  const cell = (attr, v, on, label) => `<button type="button" class="calendar-day" ${attr}="${v}" aria-selected="${on}" aria-label="${label}" tabindex="-1">${v}</button>`;
  const mins = Array.from({length: 12}, (_, i) => String(i * 5).padStart(2, '0'));
  w.querySelector('.dt-pop').innerHTML = `<div class="calendar dt-time">
   <div class="field dt-typed"><label class="sr-only" for="${w.querySelector('.dt-pop').id}-typed">Type a time</label>
    <input class="input" id="${w.querySelector('.dt-pop').id}-typed" data-dt-typed inputmode="numeric" autocomplete="off" placeholder="Type a time, e.g. 09:30" value="${esc(value)}"${error ? ' aria-invalid="true"' : ''} aria-describedby="${w.querySelector('.dt-pop').id}-typed-error">
    <p class="field-error" id="${w.querySelector('.dt-pop').id}-typed-error"${error ? '' : ' hidden'}>${esc(error)}</p></div>
   <div class="dt-time-cols"><div class="dt-time-col"><span class="text-body-small font-semibold text-muted-foreground" id="${w.querySelector('.dt-pop').id}-h">Hour</span>
    <div class="calendar-grid dt-time-grid dt-hours" role="grid" aria-labelledby="${w.querySelector('.dt-pop').id}-h">${Array.from({length: 24}, (_, i) => String(i).padStart(2, '0')).map(v => cell('data-dt-hour', v, v === h, 'Hour ' + v)).join('')}</div></div>
    <div class="dt-time-col"><span class="text-body-small font-semibold text-muted-foreground" id="${w.querySelector('.dt-pop').id}-m">Minute</span>
    <div class="calendar-grid dt-time-grid dt-mins" role="grid" aria-labelledby="${w.querySelector('.dt-pop').id}-m">${mins.map(v => cell('data-dt-min', v, v === m, 'Minute ' + v)).join('')}</div></div></div></div>`;
  const grid = w.querySelectorAll('.dt-time-grid');
  [...grid].forEach(g => { (g.querySelector('[aria-selected="true"]') || g.querySelector('.calendar-day')).tabIndex = 0; });
 }

 // Open below the field, or above it when that has more room. A fixed bar in the lower half of the screen (an action
 // bar such as Assign / Continue) counts as the bottom edge. If neither side fits, scroll just enough to show it all.
 function bottomEdge(r) {
  let edge = innerHeight;
  for (const el of document.body.querySelectorAll('*')) {
   if (getComputedStyle(el).position !== 'fixed') continue;
   const b = el.getBoundingClientRect();
   if (b.height && b.height < innerHeight / 3 && b.top > innerHeight / 2 && b.left < r.right && b.right > r.left) edge = Math.min(edge, b.top);
  }
  return edge - 8;
 }
 function place(w) {
  w.classList.remove('dt-up');
  const pop = w.querySelector('.dt-pop'), field = w.getBoundingClientRect();
  let r = pop.getBoundingClientRect();
  const limit = bottomEdge(r);
  if (r.bottom <= limit) return;
  if (field.top - 8 >= r.height) { w.classList.add('dt-up'); return; }
  scrollBy({top: r.bottom - limit, behavior: 'instant'});
 }
 function opened(w) {
  delete w.dataset.view;
  w.dataset.dt === 'date' ? drawDate(w) : drawTime(w);
  place(w);
  (w.querySelector('.calendar-day[tabindex="0"]') || w.querySelector('[data-dt-typed]'))?.focus();
 }

 // Runs after cognia-components.js has toggled the popover on the same click.
 document.addEventListener('click', e => {
  const t = e.target.closest('.dt-trigger');
  if (t) { const w = wrapOf(t); if (t.getAttribute('aria-expanded') === 'true') opened(w); return; }
  const w = wrapOf(e.target); if (!w) return;
  const nav = e.target.closest('[data-dt-month]');
  if (nav) { const v = new Date(w.dataset.view + '-01T12:00:00'); v.setMonth(v.getMonth() + Number(nav.dataset.dtMonth)); w.dataset.view = iso(v).slice(0, 7); drawDate(w); w.querySelector(`[data-dt-month="${nav.dataset.dtMonth}"]`).focus(); return; }
  const day = e.target.closest('[data-dt-day]');
  if (day) { set(w, day.dataset.dtDay); close(w); return; }
  const hour = e.target.closest('[data-dt-hour]');
  if (hour) { const m = (inputOf(w).value.split(':')[1]) || '00'; set(w, hour.dataset.dtHour + ':' + m); drawTime(w); w.querySelector('[data-dt-min][aria-selected="true"]')?.focus(); return; }
  const min = e.target.closest('[data-dt-min]');
  if (min) { const h = (inputOf(w).value.split(':')[0]) || '09'; set(w, h + ':' + min.dataset.dtMin); close(w); }
 });

 // Arrow keys move through the cells; Page Up and Page Down change month; Enter in the typed field applies it.
 document.addEventListener('keydown', e => {
  const w = wrapOf(e.target); if (!w) return;
  if (e.target.matches('[data-dt-typed]') && e.key === 'Enter') {
   e.preventDefault();
   const v = parseTime(e.target.value);
   if (v) { set(w, v); close(w); } else { drawTime(w, 'Enter a time between 00:00 and 23:59, for example 09:30.'); w.querySelector('[data-dt-typed]').focus(); }
   return;
  }
  const cell = e.target.closest('.calendar-day'); if (!cell) return;
  const grid = cell.closest('.calendar-grid'), cells = [...grid.querySelectorAll('.calendar-day')], i = cells.indexOf(cell);
  const cols = w.dataset.dt === 'date' ? 7 : grid.classList.contains('dt-mins') ? 2 : 4;
  if ((e.key === 'PageUp' || e.key === 'PageDown') && w.dataset.dt === 'date') {
   e.preventDefault(); const v = new Date(w.dataset.view + '-01T12:00:00'); v.setMonth(v.getMonth() + (e.key === 'PageDown' ? 1 : -1)); w.dataset.view = iso(v).slice(0, 7); drawDate(w); w.querySelector('.calendar-day[tabindex="0"]').focus(); return;
  }
  const step = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols}[e.key];
  const to = step != null ? i + step : e.key === 'Home' ? i - (i % cols) : e.key === 'End' ? i - (i % cols) + cols - 1 : null;
  if (to == null) return;
  e.preventDefault();
  const next = cells[Math.max(0, Math.min(cells.length - 1, to))];
  cell.tabIndex = -1; next.tabIndex = 0; next.focus();
 });

 window.capPicker = {field, show, parseTime};
})();
