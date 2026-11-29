/* ============================================================
   RARE ARCHIVE CALENDAR SCHEDULES
   startsOn.month uses JavaScript's zero-based month numbers.
============================================================ */
const RARE_CALENDAR_SCHEDULES = [
  {
    id: 'northern-virginia',
    labelKey: 'events_branch_northern_virginia',
    events: [
      { saturday: 2, location: 'Ashleigh at Lansdowne', time: { hour: 14, minute: 0 } },
      { saturday: 3, location: 'Lansdowne Heights', time: { hour: 13, minute: 30 }, startsOn: { year: 2026, month: 4 } },
      { saturday: 4, location: "Poet's Walk Leesburg", time: { hour: 15, minute: 0 }, startsOn: { year: 2026, month: 5 } }
    ]
  },
  {
    id: 'frederick-maryland',
    labelKey: 'events_branch_frederick',
    events: [
      { saturday: 1, location: 'Homewood Living Frederick' },
      { saturday: 2, location: 'Pleasant View Healthcare Center', detailKey: 'calendar_event_pleasant_view_alias' },
      { saturday: 3, location: 'HeartFields Assisted Living at Frederick' },
      { saturday: 4, location: 'Lorien Mt. Airy' }
    ]
  }
];

(function () {
  'use strict';

  const ROOT_ID = 'rare-calendar';
  const FALLBACK_LOCALE = 'en-US';
  let root = null;
  let currentToday = null;
  let currentMonth = null;
  let selectedDate = null;
  let activeBranchId = 'northern-virginia';
  let lastDayTrigger = null;

  function getActiveLanguage() {
    return typeof currentLang === 'string' ? currentLang : 'en';
  }

  function getActiveLocale() {
    const language = getActiveLanguage();
    if (typeof languageMeta !== 'undefined' && languageMeta[language] && languageMeta[language].locale) {
      return languageMeta[language].locale;
    }
    return FALLBACK_LOCALE;
  }

  function translate(key, values = {}) {
    const dictionary = typeof translations !== 'undefined'
      ? (translations[getActiveLanguage()] || translations.en || {})
      : {};
    const message = dictionary[key] || key;
    return String(message).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) =>
      values[name] === undefined ? match : String(values[name])
    );
  }

  function formatDate(date, options = {}) {
    try {
      return new Intl.DateTimeFormat(getActiveLocale(), options).format(date);
    } catch (error) {
      return new Intl.DateTimeFormat(FALLBACK_LOCALE, options).format(date);
    }
  }

  function formatTime(time) {
    if (!time) return '';
    const sample = new Date(2020, 0, 1, time.hour, time.minute || 0);
    return formatDate(sample, { hour: 'numeric', minute: '2-digit' });
  }

  function todayLocal() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function toLocalISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function fromLocalISO(value) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

  function getActiveBranch() {
    return RARE_CALENDAR_SCHEDULES.find(branch => branch.id === activeBranchId) || RARE_CALENDAR_SCHEDULES[0];
  }

  function isBeforeStart(date, startsOn) {
    if (!startsOn) return false;
    return date.getFullYear() < startsOn.year ||
      (date.getFullYear() === startsOn.year && date.getMonth() < startsOn.month);
  }

  function getEventsForDate(date) {
    if (date.getDay() !== 6) return [];
    const occurrence = Math.ceil(date.getDate() / 7);
    const branch = getActiveBranch();
    return branch.events
      .filter(event => event.saturday === occurrence && !isBeforeStart(date, event.startsOn))
      .map(event => ({ ...event, timeLabel: formatTime(event.time), branch }));
  }

  function makeDayButton(date, events) {
    const isoDate = toLocalISO(date);
    const isMuted = date.getMonth() !== currentMonth.getMonth();
    const isToday = date.getFullYear() === currentToday.getFullYear() &&
      date.getMonth() === currentToday.getMonth() && date.getDate() === currentToday.getDate();
    const isSelected = date.getFullYear() === selectedDate.getFullYear() &&
      date.getMonth() === selectedDate.getMonth() && date.getDate() === selectedDate.getDate();
    const classes = ['rc-day'];
    if (isMuted) classes.push('rc-day-muted');
    if (isToday) classes.push('rc-day-today');
    if (isSelected) classes.push('rc-day-selected');

    const summary = events.map(event => `${event.location}${event.timeLabel ? `, ${event.timeLabel}` : ''}`).join('; ');
    const ariaLabel = translate(events.length === 1
      ? 'calendar_day_aria_event'
      : events.length > 1 ? 'calendar_day_aria_multiple' : 'calendar_day_aria_empty', {
      date: formatDate(date, { dateStyle: 'full' }),
      count: events.length,
      events: summary
    });
    const pills = events.map(event => `
      <span class="rc-event-pill">${event.timeLabel ? `${escapeHTML(event.timeLabel)} ` : ''}${escapeHTML(event.location)}</span>
      <span class="rc-event-dot" aria-hidden="true"></span>
    `).join('');

    return `<button class="${classes.join(' ')}" type="button" role="gridcell" data-rc-date="${isoDate}"
      aria-label="${escapeHTML(ariaLabel)}" aria-pressed="${isSelected ? 'true' : 'false'}"${isToday ? ' aria-current="date"' : ''}>
      <span class="rc-day-number">${date.getDate()}</span>${pills}
    </button>`;
  }

  function render() {
    if (!root) return;
    currentToday = todayLocal();
    const branch = getActiveBranch();
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const firstVisible = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 - monthStart.getDay());
    const weekdays = [];
    for (let index = 0; index < 7; index += 1) {
      const day = new Date(2023, 0, 1 + index);
      weekdays.push(`<div class="rc-weekday" role="columnheader">${escapeHTML(formatDate(day, { weekday: 'short' }))}</div>`);
    }

    const rows = [];
    for (let week = 0; week < 6; week += 1) {
      const cells = [];
      for (let weekday = 0; weekday < 7; weekday += 1) {
        const offset = (week * 7) + weekday;
        const date = new Date(firstVisible.getFullYear(), firstVisible.getMonth(), firstVisible.getDate() + offset);
        const isInCurrentMonth = date.getFullYear() === monthStart.getFullYear() && date.getMonth() === monthStart.getMonth();
        cells.push(makeDayButton(date, isInCurrentMonth ? getEventsForDate(date) : []));
      }
      rows.push(`<div class="rc-row" role="row">${cells.join('')}</div>`);
    }

    const tabs = RARE_CALENDAR_SCHEDULES.map(item => {
      const selected = item.id === activeBranchId;
      return `<button class="rc-tab" id="rc-tab-${item.id}" type="button" role="tab"
        aria-selected="${selected ? 'true' : 'false'}" aria-controls="rc-panel" tabindex="${selected ? '0' : '-1'}"
        data-rc-branch="${item.id}">${escapeHTML(translate(item.labelKey))}</button>`;
    }).join('');

    root.innerHTML = `
      <div class="rc-calendar">
        <div class="rc-tabs" role="tablist" aria-label="${escapeHTML(translate('calendar_tablist_label'))}">${tabs}</div>
        <section class="rc-card" id="rc-panel" role="tabpanel" aria-labelledby="rc-tab-${branch.id}" tabindex="0">
          <header class="rc-header">
            <h3 class="rc-title" id="rc-month-label">${escapeHTML(formatDate(monthStart, { month: 'long', year: 'numeric' }))}</h3>
            <div class="rc-controls" role="group" aria-label="${escapeHTML(translate('calendar_navigation_label'))}">
              <div class="rc-arrows">
                <button class="rc-button rc-arrow" type="button" data-rc-action="previous" aria-label="${escapeHTML(translate('calendar_prev_label'))}">&#8249;</button>
                <button class="rc-button rc-arrow" type="button" data-rc-action="next" aria-label="${escapeHTML(translate('calendar_next_label'))}">&#8250;</button>
              </div>
              <button class="rc-button rc-today" type="button" data-rc-action="today" aria-label="${escapeHTML(translate('calendar_today_label'))}">${escapeHTML(translate('calendar_today_label'))}</button>
            </div>
          </header>
          <div class="rc-grid" id="rc-grid" role="grid" aria-labelledby="rc-month-label">
            <div class="rc-row rc-weekday-row" role="row">${weekdays.join('')}</div>
            ${rows.join('')}
          </div>
        </section>
        <div class="rc-popup-layer" data-rc-popup hidden aria-hidden="true">
          <section class="rc-popup" role="dialog" aria-modal="true" aria-labelledby="rc-popup-title" aria-describedby="rc-popup-details">
            <button class="rc-popup-close" type="button" data-rc-action="close" aria-label="${escapeHTML(translate('calendar_modal_close_label'))}">&times;</button>
            <p class="rc-popup-date" data-rc-popup-date></p>
            <h4 class="rc-popup-title" id="rc-popup-title">${escapeHTML(translate('calendar_popup_title'))}</h4>
            <div class="rc-popup-details" id="rc-popup-details" data-rc-popup-details></div>
          </section>
        </div>
      </div>`;
  }

  function appendDetail(container, labelKey, value, secondaryText = '') {
    const row = document.createElement('div');
    row.className = 'rc-detail-row';
    const label = document.createElement('span');
    label.className = 'rc-detail-label';
    label.textContent = translate(labelKey);
    const text = document.createElement('span');
    text.className = 'rc-detail-value';
    text.textContent = value;
    if (secondaryText) {
      const secondary = document.createElement('span');
      secondary.className = 'rc-detail-secondary';
      secondary.textContent = secondaryText;
      text.appendChild(secondary);
    }
    row.append(label, text);
    container.appendChild(row);
  }

  function closePopup(restoreFocus = false) {
    if (!root) return;
    const layer = root.querySelector('[data-rc-popup]');
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    layer.setAttribute('aria-hidden', 'true');
    if (restoreFocus && lastDayTrigger && lastDayTrigger.isConnected) lastDayTrigger.focus();
  }

  function openPopup(date, events, trigger) {
    const layer = root.querySelector('[data-rc-popup]');
    const dateLabel = root.querySelector('[data-rc-popup-date]');
    const details = root.querySelector('[data-rc-popup-details]');
    const title = root.querySelector('#rc-popup-title');
    if (!layer || !dateLabel || !details || !title) return;

    lastDayTrigger = trigger;
    dateLabel.textContent = formatDate(date, { dateStyle: 'full' });
    title.textContent = translate('calendar_popup_title');
    details.replaceChildren();
    events.forEach(event => {
      appendDetail(details, 'calendar_popup_location_label', event.location,
        event.detailKey ? translate(event.detailKey) : '');
      if (event.timeLabel) appendDetail(details, 'calendar_popup_time_label', event.timeLabel);
      appendDetail(details, 'calendar_popup_branch_label', translate(event.branch.labelKey));
    });
    layer.hidden = false;
    layer.setAttribute('aria-hidden', 'false');
    const closeButton = layer.querySelector('.rc-popup-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function focusDay(isoDate) {
    const button = root.querySelector(`[data-rc-date="${isoDate}"]`);
    if (button) button.focus();
  }

  function changeBranch(branchId, focusTab = false) {
    if (!RARE_CALENDAR_SCHEDULES.some(branch => branch.id === branchId)) return;
    closePopup(false);
    activeBranchId = branchId;
    render();
    if (focusTab) {
      const tab = root.querySelector(`[data-rc-branch="${branchId}"]`);
      if (tab) tab.focus();
    }
  }

  function handleClick(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const action = target.closest('[data-rc-action]');
    if (action) {
      const name = action.dataset.rcAction;
      if (name === 'previous') {
        closePopup(false);
        currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
        render();
      } else if (name === 'next') {
        closePopup(false);
        currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
        render();
      } else if (name === 'today') {
        currentToday = todayLocal();
        selectedDate = new Date(currentToday.getFullYear(), currentToday.getMonth(), currentToday.getDate());
        currentMonth = new Date(currentToday.getFullYear(), currentToday.getMonth(), 1);
        closePopup(false);
        render();
      } else if (name === 'close') {
        closePopup(true);
      }
      return;
    }

    const tab = target.closest('[data-rc-branch]');
    if (tab) {
      changeBranch(tab.dataset.rcBranch);
      return;
    }

    if (target.matches('[data-rc-popup]')) {
      closePopup(false);
      return;
    }

    const dayButton = target.closest('[data-rc-date]');
    if (!dayButton) return;
    const date = fromLocalISO(dayButton.dataset.rcDate);
    selectedDate = date;
    currentMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const events = getEventsForDate(date);
    const isoDate = toLocalISO(date);
    render();
    if (events.length) {
      openPopup(date, events, root.querySelector(`[data-rc-date="${isoDate}"]`));
    } else {
      focusDay(isoDate);
    }
  }

  function handleKeydown(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (event.key === 'Escape' && root.querySelector('[data-rc-popup]') && !root.querySelector('[data-rc-popup]').hidden) {
      closePopup(true);
      return;
    }

    const tab = target.closest('[data-rc-branch]');
    if (tab) {
      const currentIndex = RARE_CALENDAR_SCHEDULES.findIndex(branch => branch.id === tab.dataset.rcBranch);
      let nextIndex = currentIndex;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % RARE_CALENDAR_SCHEDULES.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + RARE_CALENDAR_SCHEDULES.length) % RARE_CALENDAR_SCHEDULES.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = RARE_CALENDAR_SCHEDULES.length - 1;
      else return;
      event.preventDefault();
      changeBranch(RARE_CALENDAR_SCHEDULES[nextIndex].id, true);
      return;
    }

    const dayButton = target.closest('[data-rc-date]');
    if (!dayButton) return;
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const nextDate = fromLocalISO(dayButton.dataset.rcDate);
    nextDate.setDate(nextDate.getDate() + offset);
    selectedDate = nextDate;
    if (nextDate.getMonth() !== currentMonth.getMonth() || nextDate.getFullYear() !== currentMonth.getFullYear()) {
      currentMonth = new Date(nextDate.getFullYear(), nextDate.getMonth(), 1);
    }
    const isoDate = toLocalISO(nextDate);
    render();
    focusDay(isoDate);
  }

  function init() {
    root = document.getElementById(ROOT_ID);
    if (!root || root.dataset.rcInitialized === 'true') return;
    root.dataset.rcInitialized = 'true';
    currentToday = todayLocal();
    selectedDate = new Date(currentToday.getFullYear(), currentToday.getMonth(), currentToday.getDate());
    currentMonth = new Date(currentToday.getFullYear(), currentToday.getMonth(), 1);
    root.addEventListener('click', handleClick);
    root.addEventListener('keydown', handleKeydown);
    render();
    window.RareArchiveCalendar = { render };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
