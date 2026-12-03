/**
 * Project explorer: search, filter by technology, show only live demos, switch between grid and list,
 * and preview a running project inside the page at desktop or phone width.
 * Works on top of the existing category filter (which toggles .active); this only adds .rk-miss.
 */
(function () {
  var LIVE = /^https:\/\/([a-z0-9-]+\.)*(netlify\.app|vercel\.app|onrender\.com|rajathkiran\.me)(\/|$)/i;
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var icon = function (n, s) { return window.RK_ICON ? window.RK_ICON(n, s || 18) : ''; };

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
      if (d.live) {
        var b = el('button', 'rk-try'); b.type = 'button';
        b.innerHTML = '<span class="rk-dot" aria-hidden="true"></span><span>Preview live</span>';
        b.setAttribute('aria-label', 'Preview live: ' + d.title);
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
      '<label class="rk-search">' + icon('search', 18) + '<span class="rk-sr">Search projects</span><input type="search" placeholder="Search projects, e.g. voice or Python" autocomplete="off"></label>' +
      '<button type="button" class="rk-toggle" data-live-only aria-pressed="false"><span class="rk-dot" aria-hidden="true"></span>Live demos</button>' +
      '<div class="rk-view rk-view-layout" role="group" aria-label="Layout"><button type="button" data-view="grid">Grid</button><button type="button" data-view="list">List</button></div>' +
      '</div><div class="rk-techs" role="group" aria-label="Filter by technology"></div>' +
      '<div class="rk-explore-foot"><p class="rk-count" role="status" aria-live="polite"></p><button type="button" class="rk-clear" hidden>Clear filters</button></div>';
    list.parentNode.insertBefore(bar, list);
    var empty = el('p', 'rk-empty', 'No project matches those filters. Clear them, or try a different word.'); empty.hidden = true;
    list.parentNode.insertBefore(empty, list);
    var input = bar.querySelector('input'), techs = bar.querySelector('.rk-techs'), count = bar.querySelector('.rk-count'),
      clear = bar.querySelector('.rk-clear'), liveBtn = bar.querySelector('[data-live-only]');

    top.forEach(function (t) {
      var b = el('button', 'rk-tech', t); b.type = 'button'; b.appendChild(el('i', '', String(counts[t])));
      b.setAttribute('data-tech', t);
      b.addEventListener('click', function () { state.tech = state.tech === t ? '' : t; apply(); });
      techs.appendChild(b);
    });

    function apply() {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
      data.forEach(function (d) {
        var ok = (!state.tech || d.tags.indexOf(state.tech) >= 0) && (!state.live || !!d.live) && words.every(function (w) { return d.text.indexOf(w) >= 0; });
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
      var filtered = !!(state.q || state.tech || state.live);
      count.textContent = shown + (shown === 1 ? ' project' : ' projects') + (filtered ? (shown === 1 ? ' matches' : ' match') : '');
      clear.hidden = !filtered; empty.hidden = shown > 0;
      liveBtn.setAttribute('aria-pressed', String(state.live));
      [].forEach.call(techs.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tech') === state.tech)); });
    }
    function setView(v, remember) {
      list.classList.toggle('rk-grid', v === 'grid'); section.classList.toggle('rk-grid-on', v === 'grid');
      [].forEach.call(bar.querySelectorAll('[data-view]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
      if (remember) { try { localStorage.setItem('rk_project_view', v); } catch (e) { /* ignore */ } }
    }
    input.addEventListener('input', function () { state.q = input.value.trim(); apply(); });
    liveBtn.addEventListener('click', function () { state.live = !state.live; apply(); });
    clear.addEventListener('click', function () { state = { q: '', tech: '', live: false }; input.value = ''; apply(); input.focus(); });
    [].forEach.call(bar.querySelectorAll('[data-view]'), function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view'), true); }); });
    section.addEventListener('click', function (e) { if (e.target.closest('[data-filter-btn], [data-select-item]')) setTimeout(apply, 0); });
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
        '<a class="rk-pv-open" target="_blank" rel="noopener noreferrer">Open in new tab ↗</a>' +
        '<button type="button" class="rk-pv-x" aria-label="Close preview">' + (icon('close', 20) || '×') + '</button></div></div>' +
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
        note.textContent = 'Running live. Microphone and other device features only work in a new tab.';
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
