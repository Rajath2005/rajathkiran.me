/**
 * Project explorer: search, filter by technology, show only live demos, switch between grid and list,
 * and preview a running project inside the page at desktop or phone width.
 * Works on top of the existing category filter (which toggles .active); this only adds .rk-miss.
 */
(function () {
  var LIVE = /^https:\/\/([a-z0-9-]+\.)*(netlify\.app|vercel\.app|onrender\.com|rajathkiran\.me)(\/|$)/i;
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  // Keep scrolling, pinch zoom and edge navigation native. Only the notebook
  // paper can turn a page; interactive diagrams and media own their gestures.
  function enableSheetSwipe(sheet) {
    const narrow = matchMedia('(max-width: 900px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let drag;

    function reset() {
      if (!drag) return;
      drag = null;
      sheet.classList.remove('is-pulling');
      sheet.style.removeProperty('translate');
    }

    sheet.addEventListener('touchstart', event => {
      reset();
      if (!narrow.matches || event.touches.length !== 1 || window.visualViewport?.scale > 1) return;
      const target = event.target;
      if (target.closest('button, a, input, textarea, select, summary, [role="button"], [contenteditable]')) return;
      if (target !== sheet && !target.closest('.cs-sheet-header, .cs-sheet-banner-wrap, .cs-sheet-grid, .cs-sheet-actions, .rk-facts, .cs-nav-count')) return;
      const touch = event.touches[0];
      if (touch.clientX < 32 || touch.clientX > innerWidth - 32) return;
      drag = { x: touch.clientX, y: touch.clientY, top: sheet.scrollTop, start: event.timeStamp };
    }, { passive: true });

    sheet.addEventListener('touchmove', event => {
      // Chromium can flush a queued move from the previous gesture.
      if (!drag || event.timeStamp < drag.start) return;
      if (event.touches.length !== 1 || sheet.scrollTop !== drag.top) return reset();
      const dx = event.touches[0].clientX - drag.x;
      const dy = event.touches[0].clientY - drag.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      if (Math.abs(dx) < 2 * Math.abs(dy)) return reset();
      drag.button = sheet.querySelector(dx < 0 ? '[data-cs-step="1"]' : '[data-cs-step="-1"]');
      if (!reduced.matches) {
        const limit = drag.button?.disabled ? 5 : 20;
        sheet.classList.add('is-pulling');
        sheet.style.translate = (limit * Math.tanh(dx / 100)) + 'px 0';
      }
    }, { passive: true });

    sheet.addEventListener('touchend', event => {
      if (!drag) return;
      const { button, x, y, top } = drag;
      reset();
      if (!button || button.disabled || !button.isConnected || sheet.scrollTop !== top) return;
      const dx = event.changedTouches[0].clientX - x;
      const dy = event.changedTouches[0].clientY - y;
      if (Math.abs(dx) < 2 * Math.abs(dy) || Math.abs(dx) < Math.min(100, sheet.clientWidth * .2)) return;
      if (dx * Number(button.dataset.csStep) < 0 && window.getSelection().isCollapsed) button.click();
    }, { passive: true });
    sheet.addEventListener('touchcancel', reset);
    window.addEventListener('rk:sheet', reset);
  }

  // Restore the opener when the associated project card is hidden.
  function manageSheetFocus() {
    var modal = document.querySelector('[data-project-modal-container]');
    var closeButton = modal.querySelector('[data-project-modal-close]');
    var sheet = modal.querySelector('[data-demo-fallback]');
    enableSheetSwipe(sheet);
    var label = modal.getAttribute('aria-label');
    var previousFocus, returnLink, open = false;
    new MutationObserver(function () {
      var active = modal.classList.contains('active');
      if (active === open) return;
      open = active;
      if (open) {
        previousFocus = document.activeElement;
        sheet.scrollTop = 0;
        // Wait for the inherited visibility of the newly opened sheet to settle.
        requestAnimationFrame(function () {
          if (open) closeButton.focus({ preventScroll: true });
        });
      } else {
        modal.setAttribute('aria-label', label);
        // A study can be reached directly or by paging through a filtered collection.
        var target = previousFocus;
        if (returnLink && returnLink.getClientRects().length) {
          const opener = previousFocus?.closest('.rk-open-lab');
          target = opener?.parentElement === returnLink.parentElement ? opener : returnLink;
          var rect = returnLink.getBoundingClientRect();
          if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
            returnLink.scrollIntoView({ block: 'center', behavior: 'instant' });
          }
        }
        returnLink = null;
        if (target && target.isConnected) target.focus({ preventScroll: true });
      }
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('rk:sheet', function (event) {
      returnLink = event.detail.link;
      // Stepping to another study replaces the focused navigation button.
      var title = sheet.querySelector('.cs-sheet-title');
      if (!title) return;
      modal.setAttribute('aria-label', event.detail.title);
      title.tabIndex = -1;
      if (open && document.activeElement === document.body) title.focus({ preventScroll: true });
    });
    modal.addEventListener('keydown', function (event) {
      if (event.target.matches('video') && event.key.startsWith('Arrow')) event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeButton.click();
      }
      if (event.key !== 'Tab') return;
      var controls = Array.from(modal.querySelectorAll('button:enabled, a[href], iframe, video[controls], [tabindex="0"]'))
        .filter(function (control) { return control.getClientRects().length; });
      var last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === closeButton) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        closeButton.focus();
      }
    });
  }
  manageSheetFocus();

  function init() {
    var section = document.querySelector('section.projects');
    var list = section && section.querySelector('.project-list');
    if (!list || section.querySelector('.rk-explore')) return;
    var data = [].slice.call(list.querySelectorAll('.project-item')).map(function (li) {
      var link = li.querySelector(':scope > a');
      var q = function (s) { var n = li.querySelector(s); return n ? n.textContent.trim().replace(/\s+/g, ' ') : ''; };
      var tags = [].map.call(li.querySelectorAll('.project-tech-tags .tech-tag'), function (t) { return t.textContent.trim(); });
      var url = li.getAttribute('data-live') || (link && link.getAttribute('href')) || '';
      var d = { li: li, title: q('.project-title'), tags: tags, live: LIVE.test(url) ? url : '' };
      d.text = (d.title + ' ' + q('.project-category') + ' ' + q('.project-desc') + ' ' + tags.join(' ')).toLowerCase();
      if (li.dataset.cloudLab) {
        d.text += ' interactive cloud labs simulation';
        var lab = el('button', 'rk-open-lab', 'Run lab');
        lab.type = 'button';
        lab.setAttribute('aria-label', 'Run lab for ' + d.title);
        lab.setAttribute('aria-haspopup', 'dialog');
        lab.addEventListener('click', function () { link.click(); });
        li.appendChild(lab);
      }
      if (d.live) {
        var b = el('button', 'rk-try'); b.type = 'button';
        b.innerHTML = '<span class="rk-dot" aria-hidden="true"></span><span>Preview live</span>';
        if (li.dataset.cloudLab) b.lastElementChild.textContent = 'Dashboard';
        b.setAttribute('aria-label', (li.dataset.cloudLab ? 'Dashboard for ' : 'Preview live: ') + d.title);
        b.addEventListener('click', function () { openPreview(d); });
        li.appendChild(b);
      }
      return d;
    });

    var counts = {};
    data.forEach(function (d) { d.tags.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var top = Object.keys(counts).filter(function (t) { return counts[t] > 1; })
      .sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); }).slice(0, 9);

    var state = { q: '', tech: '', live: false };
    var view = 'grid';
    try { if (localStorage.getItem('rk_project_view') === 'list') view = 'list'; } catch (e) { /* private mode */ }

    var bar = el('div', 'rk-explore');
    bar.innerHTML =
      '<div class="rk-explore-row">' +
      '<label class="rk-search"><ion-icon name="search"></ion-icon><span class="rk-sr">Search projects</span><input type="search" placeholder="Search projects" autocomplete="off"></label>' +
      '<button type="button" class="rk-toggle rk-filter-toggle" aria-controls="rk-filters" aria-expanded="false"><span>Filters</span><ion-icon name="chevron-down"></ion-icon></button>' +
      '<button type="button" class="rk-toggle" data-live-only aria-pressed="false"><span class="rk-dot" aria-hidden="true"></span>Live demos</button>' +
      '<div class="rk-view rk-view-layout" role="group" aria-label="Layout"><button type="button" data-view="grid">Grid</button><button type="button" data-view="list">List</button></div>' +
      '</div><div id="rk-filters"><div class="rk-techs" role="group" aria-label="Filter by technology"></div></div>' +
      '<div class="rk-explore-foot"><p class="rk-count" role="status" aria-live="polite"></p><button type="button" class="rk-clear" hidden>Clear filters</button></div>';
    list.parentNode.insertBefore(bar, list);
    var empty = el('p', 'rk-empty', 'No project matches those filters. Clear them, or try a different word.'); empty.hidden = true;
    list.parentNode.insertBefore(empty, list);
    var input = bar.querySelector('input'), techs = bar.querySelector('.rk-techs'), count = bar.querySelector('.rk-count'),
      clear = bar.querySelector('.rk-clear'), liveBtn = bar.querySelector('[data-live-only]');
    var filters = bar.querySelector('#rk-filters');
    var filterToggle = bar.querySelector('.rk-filter-toggle');
    var categories = section.querySelector('.filter-list');
    var categoryButtons = categories.querySelectorAll('[data-filter-btn]');
    filters.prepend(categories);
    filterToggle.addEventListener('click', function () {
      var expanded = filterToggle.getAttribute('aria-expanded') === 'true';
      filterToggle.setAttribute('aria-expanded', String(!expanded));
      filters.classList.toggle('is-open', !expanded);
    });

    top.forEach(function (t) {
      var b = el('button', 'rk-tech', t); b.type = 'button'; b.appendChild(el('i', '', String(counts[t])));
      b.setAttribute('data-tech', t);
      b.addEventListener('click', function () { state.tech = state.tech === t ? '' : t; apply(); });
      techs.appendChild(b);
    });

    function apply() {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
      var available = {};
      data.forEach(function (d) {
        var matches = (!state.live || !!d.live) && words.every(function (w) { return d.text.indexOf(w) >= 0; });
        if (matches && d.li.classList.contains('active')) {
          d.tags.forEach(function (tag) { available[tag] = (available[tag] || 0) + 1; });
        }
        var ok = matches && (!state.tech || d.tags.includes(state.tech));
        d.li.classList.toggle('rk-miss', !ok);
        if (ok && d.li.classList.contains('active')) shown++;
      });
      // a tier heading with nothing under it is noise
      var head = null, any = false;
      [].forEach.call(list.children, function (li) {
        if (li.classList.contains('rk-tier')) { if (head) head.hidden = !any; head = li; any = false; }
        else if (li.classList.contains('active') && !li.classList.contains('rk-miss')) any = true;
      });
      if (head) head.hidden = !any;
      var selected = categories.querySelector('.active');
      var category = selected && selected !== categoryButtons[0] ? selected.textContent.trim() : '';
      var activeFilters = [category, state.tech].filter(Boolean);
      var filtered = !!(state.q || activeFilters.length || state.live);
      categoryButtons.forEach(function (button) { button.setAttribute('aria-pressed', String(button === selected)); });
      filterToggle.querySelector('span').textContent = activeFilters.length ? 'Filters (' + activeFilters.length + ')' : 'Filters';
      count.textContent = shown + (filtered ? ' of ' + data.length : '') + ' projects';
      clear.hidden = !filtered; empty.hidden = shown > 0;
      liveBtn.setAttribute('aria-pressed', String(state.live));
      [].forEach.call(techs.children, function (b) {
        var tag = b.dataset.tech;
        b.setAttribute('aria-pressed', String(tag === state.tech));
        b.querySelector('i').textContent = available[tag] || 0;
        b.disabled = !available[tag] && tag !== state.tech;
      });
    }
    function setView(v, remember) {
      list.classList.toggle('rk-grid', v === 'grid'); section.classList.toggle('rk-grid-on', v === 'grid');
      [].forEach.call(bar.querySelectorAll('[data-view]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
      if (remember) { try { localStorage.setItem('rk_project_view', v); } catch (e) { /* ignore */ } }
    }
    input.addEventListener('input', function () { state.q = input.value.trim(); apply(); });
    liveBtn.addEventListener('click', function () { state.live = !state.live; apply(); });
    clear.addEventListener('click', function () {
      state = { q: '', tech: '', live: false };
      input.value = '';
      categoryButtons[0].click();
      input.focus({ preventScroll: true });
    });
    [].forEach.call(bar.querySelectorAll('[data-view]'), function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view'), true); }); });
    section.addEventListener('click', function (e) {
      if (e.target.closest('[data-filter-btn], [data-select-item]')) apply();
    });
    setView(view); apply();

    /* ---------- live preview ---------- */
    var dlg, frame, stage, shell, note, cur, mode, lastFocus, slow;
    function build() {
      dlg = el('div', 'rk-pv'); dlg.hidden = true;
      dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'rk-pv-title');
      dlg.innerHTML = '<div class="rk-pv-win"><div class="rk-pv-bar">' +
        '<div class="rk-pv-id"><h3 id="rk-pv-title"></h3><span class="rk-pv-url"></span></div>' +
        '<div class="rk-view" role="group" aria-label="Preview size"><button type="button" data-mode="desktop">Desktop</button><button type="button" data-mode="phone">Phone</button></div>' +
        '<div class="rk-pv-acts"><button type="button" data-step="-1" aria-label="Previous live project">←</button><button type="button" data-step="1" aria-label="Next live project">→</button>' +
        '<a class="rk-pv-open" target="_blank" rel="noopener noreferrer">Open in new tab <ion-icon name="open"></ion-icon></a>' +
        '<button type="button" class="rk-pv-x" aria-label="Close preview"><ion-icon name="close"></ion-icon></button></div></div>' +
        '<div class="rk-pv-stage"><div class="rk-pv-shell"></div><p class="rk-pv-note" role="status"></p></div></div>';
      document.body.appendChild(dlg);
      stage = dlg.querySelector('.rk-pv-stage'); shell = dlg.querySelector('.rk-pv-shell'); note = dlg.querySelector('.rk-pv-note');
      dlg.querySelector('.rk-pv-x').addEventListener('click', close);
      dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
      [].forEach.call(dlg.querySelectorAll('[data-mode]'), function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-mode'); fit(); }); });
      [].forEach.call(dlg.querySelectorAll('[data-step]'), function (b) { b.addEventListener('click', function () { step(Number(b.getAttribute('data-step'))); }); });
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === 'Tab') {
          var f = [].filter.call(dlg.querySelectorAll('button, a[href], iframe'), function (n) { return n.offsetParent !== null; });
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
      });
      window.addEventListener('resize', function () { if (!dlg.hidden) fit(); });
    }
    function fit() {
      var w = mode === 'phone' ? 390 : 1280, h = mode === 'phone' ? 780 : 800, edge = mode === 'phone' ? 16 : 3;
      var k = Math.max(0.1, Math.min(1, (stage.clientWidth - 24 - edge) / w, (stage.clientHeight - 70 - edge) / h));
      shell.classList.toggle('is-phone', mode === 'phone');
      shell.style.width = w * k + 'px'; shell.style.height = h * k + 'px';
      if (frame) { frame.style.width = w + 'px'; frame.style.height = h + 'px'; frame.style.transform = 'scale(' + k + ')'; }
      [].forEach.call(dlg.querySelectorAll('[data-mode]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode)); });
    }
    function load(d) {
      cur = d; clearTimeout(slow);
      dlg.querySelector('#rk-pv-title').textContent = d.title;
      dlg.querySelector('.rk-pv-url').textContent = d.live.replace(/^https:\/\//, '').replace(/\/$/, '');
      dlg.querySelector('.rk-pv-open').href = d.live;
      shell.textContent = ''; shell.classList.add('is-loading');
      var mine = el('iframe'); frame = mine; mine.title = d.title + ' running live';
      mine.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
      mine.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      note.textContent = 'Loading ' + d.title + '…';
      mine.addEventListener('load', function () {
        if (frame !== mine) return;
        clearTimeout(slow); shell.classList.remove('is-loading');
        note.textContent = 'Open in a new tab for device access or if the preview is blocked.';
      });
      slow = setTimeout(function () { note.textContent = 'Still loading. Free hosting can take a minute to wake up, or open it in a new tab.'; }, 7000);
      mine.src = d.live; shell.appendChild(mine); fit();
    }
    function pool() { return data.filter(function (d) { return d.live && d.li.classList.contains('active') && !d.li.classList.contains('rk-miss'); }); }
    function step(n) { var p = pool(), i = p.indexOf(cur); if (p.length) load(p[(i + n + p.length) % p.length]); }
    function openPreview(d) {
      if (!dlg) build();
      lastFocus = document.activeElement; dlg.hidden = false; document.body.classList.add('rk-lock');
      mode = window.innerWidth < 700 ? 'phone' : 'desktop';
      load(d); dlg.querySelector('.rk-pv-x').focus();
    }
    function close() {
      clearTimeout(slow); dlg.hidden = true; shell.textContent = ''; frame = null; document.body.classList.remove('rk-lock');
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }
  }
  // after projects-tier.js and the tag injector have run
  function later() { setTimeout(init, 60); }
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
