/* Gallery window. Content is maintained separately in gallery-data.js. */
(function () {
  'use strict';

  const data = window.RARE_GALLERY_DATA;
  if (!data || !Array.isArray(data.branches)) return;

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const translate = (key, values = {}) => {
    const raw = window.RareArchiveI18n?.t(key) || key;
    return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), raw);
  };
  const formatDate = value => {
    if (!value) return translate('gal_date_todo');
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day, 12);
    const locale = document.documentElement.lang || 'en';
    try {
      return new Intl.DateTimeFormat(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
    } catch (error) {
      return new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
    }
  };
  const branchById = id => data.branches.find(branch => branch.id === id) || data.branches[0];
  const eventDateNumber = event => {
    if (!event?.date) return -1;
    const [year, month, day] = event.date.split('-').map(Number);
    return year * 10000 + month * 100 + day;
  };
  const photosForHome = home => home.events.flatMap(event => event.photos.map(photo => ({ ...photo, event })))
    .sort((a, b) => eventDateNumber(b.event) - eventDateNumber(a.event));

  function init() {
    if (document.querySelector('.gal-backdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.className = 'gal-backdrop';
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = `
      <section class="gal-window" role="dialog" aria-modal="true" aria-hidden="true" tabindex="-1">
        <header class="gal-header">
          <div class="gal-header-top">
            <button class="gal-back" type="button"><span aria-hidden="true">‹</span><span class="gal-back-label"></span></button>
            <nav class="gal-breadcrumbs" aria-label=""></nav>
            <button class="gal-close" type="button"><span aria-hidden="true">×</span></button>
          </div>
          <div class="gal-branch-tabs" role="tablist"></div>
        </header>
        <main class="gal-content"></main>
      </section>`;
    document.body.append(backdrop);

    const dialog = backdrop.querySelector('.gal-window');
    const content = backdrop.querySelector('.gal-content');
    const branchTabs = backdrop.querySelector('.gal-branch-tabs');
    const breadcrumbs = backdrop.querySelector('.gal-breadcrumbs');
    const backButton = backdrop.querySelector('.gal-back');
    const closeButton = backdrop.querySelector('.gal-close');
    let state = { branchId: data.branches[0].id, homeId: null, photoIndex: 0, view: 'homes' };
    let returnFocus = null;
    let swipeStartX = null;

    function activeBranch() { return branchById(state.branchId); }
    function activeHome() { return activeBranch().homes.find(home => home.id === state.homeId); }
    function activePhotos() { const home = activeHome(); return home ? photosForHome(home) : []; }
    function setButtonLabel(button, key, visibleText) {
      button.setAttribute('aria-label', translate(key));
      if (visibleText !== undefined) button.textContent = visibleText;
    }
    function renderTabs() {
      branchTabs.setAttribute('aria-label', translate('gal_branch_tabs_aria'));
      branchTabs.innerHTML = data.branches.map(branch => `
        <button class="gal-branch-tab" id="gal-tab-${escapeHtml(branch.id)}" type="button" role="tab"
          aria-selected="${branch.id === state.branchId}" tabindex="${branch.id === state.branchId ? '0' : '-1'}"
          data-branch-tab="${escapeHtml(branch.id)}">${escapeHtml(translate(branch.nameKey))}</button>`).join('');
    }
    function renderBreadcrumbs() {
      const branch = activeBranch();
      const home = activeHome();
      breadcrumbs.setAttribute('aria-label', translate('gal_breadcrumbs_aria'));
      const items = [`<button type="button" data-crumb="homes">${escapeHtml(translate('nav_gallery'))}</button>`];
      if (branch) items.push(`<span aria-hidden="true">›</span><button type="button" data-crumb="branch">${escapeHtml(translate(branch.nameKey))}</button>`);
      if (home && state.view === 'viewer') items.push(`<span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(home.name)}</span>`);
      breadcrumbs.innerHTML = items.join('');
      breadcrumbs.querySelector('[data-crumb="homes"]')?.setAttribute('aria-label', translate('gal_back_to_branches_aria'));
      breadcrumbs.querySelector('[data-crumb="branch"]')?.setAttribute('aria-label', translate('gal_back_to_homes_aria', { branch: translate(branch.nameKey) }));
    }
    function renderHeader() {
      const isViewer = state.view === 'viewer';
      backButton.hidden = state.view === 'homes';
      backButton.querySelector('.gal-back-label').textContent = translate('gal_back');
      backButton.setAttribute('aria-label', translate(isViewer ? 'gal_back_to_homes_aria' : 'gal_back'));
      closeButton.setAttribute('aria-label', translate('gal_close_aria'));
      renderTabs();
      renderBreadcrumbs();
    }
    function renderHomes() {
      const branch = activeBranch();
      content.innerHTML = `<section class="gal-home-view" aria-labelledby="gal-home-view-title">
        <h2 class="gal-view-title" id="gal-home-view-title">${escapeHtml(translate(branch.nameKey))}</h2>
        <div class="gal-home-grid" aria-label="${escapeHtml(translate('gal_homes_aria'))}">
          ${branch.homes.map(home => {
            const photos = photosForHome(home);
            const cover = photos[0];
            const countKey = photos.length === 1 ? 'gal_photo_count_one' : 'gal_photo_count';
            return `<button class="gal-home-card${cover ? '' : ' gal-home-card-empty'}" type="button" data-home="${escapeHtml(home.id)}">
              <span class="gal-home-cover">${cover
                ? `<img src="${escapeHtml(cover.src)}" alt="" loading="lazy">`
                : `<span class="gal-cover-placeholder" aria-hidden="true">✦</span>`}</span>
              <span class="gal-home-card-copy"><span class="gal-home-name">${escapeHtml(home.name)}</span>
                ${home.formerPartner ? `<span class="gal-former-badge">${escapeHtml(translate('gal_former_partner'))}</span>` : ''}
                <span class="gal-photo-count">${escapeHtml(translate(countKey, { count: photos.length }))}</span>
                ${photos.length ? '' : `<span class="gal-coming-soon">${escapeHtml(translate('gal_photos_coming_soon'))}</span>`}
              </span></button>`;
          }).join('')}
        </div>
      </section>`;
    }
    function renderEmptyHome() {
      const home = activeHome();
      content.innerHTML = `<section class="gal-empty-state" aria-live="polite">
        <span class="gal-empty-mark" aria-hidden="true">✦</span>
        <h2 class="gal-view-title">${escapeHtml(home?.name || '')}</h2>
        <p>${escapeHtml(translate('gal_photos_coming_soon'))}</p>
        <p class="gal-empty-description">${escapeHtml(translate('gal_empty_description'))}</p>
      </section>`;
    }
    function renderViewer() {
      const home = activeHome();
      const photos = activePhotos();
      if (!home || !photos.length) { renderEmptyHome(); return; }
      state.photoIndex = Math.max(0, Math.min(state.photoIndex, photos.length - 1));
      const selected = photos[state.photoIndex];
      const dateText = formatDate(selected.event.date);
      const description = selected.event.description && !selected.event.description.startsWith('TODO')
        ? selected.event.description
        : (selected.description && !selected.description.startsWith('TODO') ? selected.description : translate('gal_details_todo'));
      const alt = selected.alt || translate('gal_image_alt_fallback', { home: home.name, date: dateText });
      const branch = activeBranch();
      content.innerHTML = `<section class="gal-viewer" aria-label="${escapeHtml(translate('gal_gallery_dialog_aria', { home: home.name }))}">
        <div class="gal-viewer-main">
          <div class="gal-image-stage">
            <button class="gal-photo-arrow gal-photo-prev" type="button" aria-label="${escapeHtml(translate('gal_previous_aria'))}" ${state.photoIndex === 0 ? 'disabled' : ''}>‹</button>
            <img class="gal-main-image" src="${escapeHtml(selected.src)}" alt="${escapeHtml(alt)}" fetchpriority="high">
            <button class="gal-photo-arrow gal-photo-next" type="button" aria-label="${escapeHtml(translate('gal_next_aria'))}" ${state.photoIndex === photos.length - 1 ? 'disabled' : ''}>›</button>
          </div>
          <div class="gal-filmstrip-wrap"><div class="gal-filmstrip" role="group" aria-label="${escapeHtml(translate('gal_filmstrip_aria', { home: home.name }))}">
            ${photos.map((photo, index) => `<button class="gal-thumbnail${index === state.photoIndex ? ' is-selected' : ''}" type="button" data-photo-index="${index}" aria-label="${escapeHtml(translate('gal_photo_counter', { current: index + 1, total: photos.length }))}" aria-current="${index === state.photoIndex ? 'true' : 'false'}" tabindex="${index === state.photoIndex ? '0' : '-1'}"><img src="${escapeHtml(photo.src)}" alt="" loading="lazy"></button>`).join('')}
          </div></div>
        </div>
        <aside class="gal-info-panel" aria-live="polite">
          <p class="gal-info-kicker">${escapeHtml(translate('gal_event_label'))}</p>
          <h2 class="gal-event-title">${escapeHtml(selected.event.title || translate('gal_details_todo'))}</h2>
          <p class="gal-event-description">${escapeHtml(description)}</p>
          <dl class="gal-info-list">
            <div><dt>${escapeHtml(translate('gal_date_label'))}</dt><dd>${escapeHtml(dateText)}</dd></div>
            <div><dt>${escapeHtml(translate('gal_home_label'))}</dt><dd>${escapeHtml(home.name)}${home.formerPartner ? ` <span class="gal-inline-former">· ${escapeHtml(translate('gal_former_partner'))}</span>` : ''}</dd></div>
            <div><dt>${escapeHtml(translate('gal_branch_label'))}</dt><dd>${escapeHtml(translate(branch.nameKey))}</dd></div>
          </dl>
          <p class="gal-photo-counter">${escapeHtml(translate('gal_photo_counter', { current: state.photoIndex + 1, total: photos.length }))}</p>
        </aside>
      </section>`;
      const filmstrip = content.querySelector('.gal-filmstrip');
      const selectedThumb = filmstrip?.querySelector('.is-selected');
      if (selectedThumb) requestAnimationFrame(() => selectedThumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }));
      preloadNeighbors(photos);
    }
    function preloadNeighbors(photos) {
      [state.photoIndex - 1, state.photoIndex + 1].forEach(index => {
        if (photos[index]) { const image = new Image(); image.src = photos[index].src; }
      });
    }
    function render() {
      if (backdrop.hidden) return;
      renderHeader();
      if (state.view === 'viewer') renderViewer();
      else if (state.view === 'empty') renderEmptyHome();
      else renderHomes();
    }
    function open(branchId, trigger) {
      state = { branchId: branchById(branchId).id, homeId: null, photoIndex: 0, view: 'homes' };
      returnFocus = trigger || document.activeElement;
      backdrop.hidden = false;
      backdrop.setAttribute('aria-hidden', 'false');
      dialog.setAttribute('aria-hidden', 'false');
      document.body.classList.add('gal-scroll-locked');
      render();
      requestAnimationFrame(() => (branchTabs.querySelector('[aria-selected="true"]') || dialog).focus());
    }
    function close() {
      backdrop.hidden = true;
      backdrop.setAttribute('aria-hidden', 'true');
      dialog.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('gal-scroll-locked');
      if (returnFocus?.isConnected) returnFocus.focus();
    }
    function showHome(homeId) {
      const home = activeBranch().homes.find(item => item.id === homeId);
      if (!home) return;
      state.homeId = homeId;
      state.photoIndex = 0;
      state.view = photosForHome(home).length ? 'viewer' : 'empty';
      render();
    }
    function back() {
      if (state.view === 'viewer' || state.view === 'empty') {
        state.view = 'homes'; state.homeId = null; state.photoIndex = 0; render();
        content.querySelector('.gal-home-card')?.focus();
      } else close();
    }
    function movePhoto(delta) {
      const photos = activePhotos();
      const next = state.photoIndex + delta;
      if (next < 0 || next >= photos.length) return;
      state.photoIndex = next;
      render();
      content.querySelector('.gal-thumbnail.is-selected')?.focus();
    }
    function setBranch(branchId) {
      if (!data.branches.some(branch => branch.id === branchId)) return;
      state = { branchId, homeId: null, photoIndex: 0, view: 'homes' };
      render();
      branchTabs.querySelector('[aria-selected="true"]')?.focus();
    }

    backdrop.addEventListener('click', event => {
      if (event.target === backdrop) { close(); return; }
      const branchTab = event.target.closest('[data-branch-tab]');
      if (branchTab) { setBranch(branchTab.dataset.branchTab); return; }
      const homeCard = event.target.closest('[data-home]');
      if (homeCard) { showHome(homeCard.dataset.home); return; }
      const crumb = event.target.closest('[data-crumb]');
      if (crumb) { if (crumb.dataset.crumb === 'homes') { state.view = 'homes'; state.homeId = null; render(); } else back(); return; }
      if (event.target.closest('.gal-close')) { close(); return; }
      if (event.target.closest('.gal-back')) { back(); return; }
      if (event.target.closest('.gal-photo-prev')) { movePhoto(-1); return; }
      if (event.target.closest('.gal-photo-next')) { movePhoto(1); return; }
      const thumb = event.target.closest('[data-photo-index]');
      if (thumb) { state.photoIndex = Number(thumb.dataset.photoIndex); render(); }
    });
    backdrop.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); if (state.view === 'homes') close(); else back(); return; }
      if (event.target.matches('[role="tab"]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const index = data.branches.findIndex(branch => branch.id === state.branchId);
        const target = event.key === 'Home' ? data.branches[0] : event.key === 'End' ? data.branches.at(-1) : data.branches[(index + (event.key === 'ArrowRight' ? 1 : -1) + data.branches.length) % data.branches.length];
        setBranch(target.id); return;
      }
      if (state.view === 'viewer' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault(); movePhoto(event.key === 'ArrowRight' ? 1 : -1); return;
      }
      if (event.key === 'Tab') {
        const focusable = [...dialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')].filter(item => !item.hidden && item.offsetParent !== null);
        if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
        const first = focusable[0], last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    content.addEventListener('pointerdown', event => { swipeStartX = event.clientX; });
    content.addEventListener('pointerup', event => {
      if (swipeStartX === null || state.view !== 'viewer') return;
      const distance = event.clientX - swipeStartX;
      if (Math.abs(distance) > 55) movePhoto(distance < 0 ? 1 : -1);
      swipeStartX = null;
    });
    content.addEventListener('wheel', event => {
      const strip = event.target.closest('.gal-filmstrip');
      if (strip && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        strip.scrollLeft += event.deltaY;
        event.preventDefault();
      }
    }, { passive: false });
    backButton.addEventListener('click', back);
    closeButton.addEventListener('click', close);

    const impactNavItem = document.getElementById('impactNavItem');
    const impactTrigger = document.getElementById('impactNavTrigger');
    const impactMenu = document.getElementById('impactDropdown');
    const galleryTrigger = document.getElementById('galleryNavTrigger');
    const galleryNavItem = document.getElementById('galleryNavItem');
    const flyoutPanel = document.getElementById('galleryNavBranches');
    let impactOpenTimer = 0, impactCloseTimer = 0, flyoutOpenTimer = 0, flyoutCloseTimer = 0;
    const cancelTimer = name => { window.clearTimeout(name); return 0; };
    function positionFlyout() {
      if (!galleryNavItem || !flyoutPanel) return;
      galleryNavItem.classList.remove('gal-open-left');
      const row = galleryNavItem.getBoundingClientRect();
      const panel = flyoutPanel.getBoundingClientRect();
      if (row.right + 8 + panel.width > document.documentElement.clientWidth - 12) {
        galleryNavItem.classList.add('gal-open-left');
      }
    }
    function setFlyoutOpen(openState, focusFirst = false) {
      flyoutOpenTimer = cancelTimer(flyoutOpenTimer);
      flyoutCloseTimer = cancelTimer(flyoutCloseTimer);
      if (openState) {
        setImpactOpen(true);
        positionFlyout();
      } else {
        galleryNavItem?.classList.remove('gal-open-left');
      }
      galleryNavItem?.classList.toggle('is-open', openState);
      galleryTrigger?.setAttribute('aria-expanded', openState ? 'true' : 'false');
      flyoutPanel?.style.setProperty('visibility', openState ? 'visible' : 'hidden', 'important');
      if (openState && focusFirst) {
        const focusDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
        window.setTimeout(() => {
          if (galleryNavItem?.classList.contains('is-open')) flyoutPanel?.querySelector('.gal-nav-branch')?.focus();
        }, focusDelay);
      }
    }
    function setImpactOpen(openState) {
      impactOpenTimer = cancelTimer(impactOpenTimer);
      impactCloseTimer = cancelTimer(impactCloseTimer);
      impactNavItem?.classList.toggle('is-open', openState);
      impactTrigger?.setAttribute('aria-expanded', openState ? 'true' : 'false');
      impactMenu?.style.setProperty('visibility', openState ? 'visible' : 'hidden', 'important');
      if (!openState) setFlyoutOpen(false);
    }
    function scheduleImpactOpen() {
      impactCloseTimer = cancelTimer(impactCloseTimer);
      if (!impactNavItem?.classList.contains('is-open')) {
        impactOpenTimer = cancelTimer(impactOpenTimer);
        impactOpenTimer = window.setTimeout(() => setImpactOpen(true), 150);
      }
    }
    function scheduleImpactClose() {
      impactOpenTimer = cancelTimer(impactOpenTimer);
      impactCloseTimer = cancelTimer(impactCloseTimer);
      impactCloseTimer = window.setTimeout(() => setImpactOpen(false), 180);
    }
    function scheduleFlyoutOpen() {
      flyoutCloseTimer = cancelTimer(flyoutCloseTimer);
      if (!galleryNavItem?.classList.contains('is-open')) {
        flyoutOpenTimer = cancelTimer(flyoutOpenTimer);
        flyoutOpenTimer = window.setTimeout(() => setFlyoutOpen(true), 150);
      }
    }
    function scheduleFlyoutClose() {
      flyoutOpenTimer = cancelTimer(flyoutOpenTimer);
      flyoutCloseTimer = cancelTimer(flyoutCloseTimer);
      flyoutCloseTimer = window.setTimeout(() => setFlyoutOpen(false), 180);
    }

    impactTrigger?.addEventListener('click', () => setImpactOpen(true));
    impactNavItem?.addEventListener('mouseenter', scheduleImpactOpen);
    impactNavItem?.addEventListener('mouseleave', scheduleImpactClose);
    impactNavItem?.addEventListener('focusout', event => {
      if (!impactNavItem.contains(event.relatedTarget)) scheduleImpactClose();
    });
    galleryNavItem?.addEventListener('mouseenter', scheduleFlyoutOpen);
    galleryNavItem?.addEventListener('mouseleave', scheduleFlyoutClose);
    galleryNavItem?.addEventListener('focusout', event => {
      if (!galleryNavItem.contains(event.relatedTarget)) scheduleFlyoutClose();
    });
    impactTrigger?.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault(); setImpactOpen(true);
        const focusDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320;
        window.setTimeout(() => {
          if (impactNavItem?.classList.contains('is-open')) document.querySelector('#impactDropdown a, #impactDropdown .gal-gallery-trigger')?.focus();
        }, focusDelay);
      }
    });
    galleryTrigger?.addEventListener('click', () => setFlyoutOpen(true));
    galleryNavItem?.addEventListener('keydown', event => {
      if (event.target === galleryTrigger && ['Enter', ' ', 'Spacebar', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
        event.preventDefault(); setFlyoutOpen(true, true); return;
      }
      const options = [...(flyoutPanel?.querySelectorAll('.gal-nav-branch') || [])];
      const optionIndex = options.indexOf(event.target);
      if (optionIndex < 0) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        options[(optionIndex + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length].focus();
      } else if (event.key === 'ArrowLeft' || event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation(); setFlyoutOpen(false); galleryTrigger?.focus();
      }
    });
    window.addEventListener('resize', () => { if (galleryNavItem?.classList.contains('is-open')) positionFlyout(); });
    document.addEventListener('click', event => {
      if (impactNavItem && !impactNavItem.contains(event.target)) setImpactOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (galleryNavItem?.classList.contains('is-open')) {
        event.preventDefault(); setFlyoutOpen(false); galleryTrigger?.focus();
      } else if (impactNavItem?.classList.contains('is-open')) {
        event.preventDefault(); setImpactOpen(false); impactTrigger?.focus();
      }
    });
    document.querySelector('#impactDropdown a[href="#impact"]')?.addEventListener('click', () => setImpactOpen(false));
    document.querySelectorAll('[data-gallery-open]').forEach(button => button.addEventListener('click', () => {
      const isMobile = button.classList.contains('gal-mobile-branch');
      setImpactOpen(false);
      if (isMobile) {
        if (typeof window.closeMobileNavigation === 'function') window.closeMobileNavigation();
        else document.getElementById('mobileMenu')?.classList.remove('open');
      }
      open(button.dataset.galleryOpen, isMobile ? document.getElementById('hamburger') : impactTrigger);
    }));
    document.querySelectorAll('a[href="#gallery"], [data-gallery-trigger]').forEach(trigger => trigger.addEventListener('click', event => {
      event.preventDefault(); open(data.branches[0].id, trigger);
    }));
    window.RareGallery = { open, close, render, data };
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
