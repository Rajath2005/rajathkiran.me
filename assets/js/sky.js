/**
 * Night sky: ten projects as stars. Click one to read about it and draw a line to the last star you visited.
 * Stars are real buttons, so it works with a keyboard and screen reader. Background stars are decoration.
 */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // x, y in percent. Hand-placed so the lines make a pleasing shape in any order.
  var STARS = [
    ['ayudost-ai', 'AyuDost AI', 50, 34], ['copd-detection-severity-classification', 'COPD detection', 28, 24],
    ['shramik-nyay', 'Shramik-Nyay', 72, 22], ['mediq-health-platform', 'MediQ Health Platform', 82, 46],
    ['highly-available-web-app', 'Highly Available Web App', 62, 62], ['microservices-on-gke', 'Microservices on GKE', 40, 66],
    ['event-driven-system', 'Event-Driven System', 18, 52], ['ml-lab', 'ML Lab', 34, 44],
    ['react-lab', 'React Lab', 66, 40], ['sitexar', 'Sitexar', 50, 80]
  ];
  var root, bgc, svg, card, opened = false, visited = [], lastFocus = null, raf = 0, bg = [], mx = 0, my = 0;
  var slugOf = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var NS = 'http://www.w3.org/2000/svg';

  function cardInfo(slug) {
    var cards = document.querySelectorAll('section.projects .project-item');
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].querySelector('.project-title');
      if (t && slugOf(t.textContent) === slug) {
        var d = cards[i].querySelector('.project-desc'), c = cards[i].querySelector('.project-category');
        return { cat: c ? c.textContent.trim() : '', desc: d ? d.textContent.trim().replace(/\s+/g, ' ') : '' };
      }
    }
    return { cat: '', desc: '' };
  }

  function build() {
    root = document.createElement('div');
    root.className = 'rk-sky'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Night sky of projects');
    root.innerHTML = '<canvas class="rk-sky-bg" aria-hidden="true"></canvas><svg class="rk-sky-lines" aria-hidden="true"></svg>' +
      '<div class="rk-sky-stars"></div>' +
      '<div class="rk-sky-head"><div><h2>Night sky</h2><p class="rk-sky-sub">Each bright star is a project. Pick one, then another, to draw a line between them. Connect all ten.</p></div>' +
      '<button type="button" class="rk-sky-x" aria-label="Close night sky">' + (window.RK_ICON ? window.RK_ICON('close', 22) : '×') + '</button></div>' +
      '<div class="rk-sky-card" role="status" aria-live="polite"></div>' +
      '<p class="rk-sky-foot"><span class="rk-sky-count">0 of 10 connected</span></p>';
    document.body.appendChild(root);
    bgc = root.querySelector('canvas'); svg = root.querySelector('svg'); card = root.querySelector('.rk-sky-card');
    var host = root.querySelector('.rk-sky-stars');
    STARS.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rk-star'; b.style.left = s[2] + '%'; b.style.top = s[3] + '%'; b.style.setProperty('--d', (i * 0.37) + 's');
      b.setAttribute('aria-label', s[1]); b.setAttribute('data-i', i);
      b.innerHTML = '<span class="rk-star-core" aria-hidden="true"></span><span class="rk-star-name" aria-hidden="true">' + s[1] + '</span>';
      b.addEventListener('click', function () { pick(i, b); });
      host.appendChild(b);
    });
    root.querySelector('.rk-sky-x').addEventListener('click', close);
    root.addEventListener('mousemove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; host.style.transform = 'translate(' + (-mx * 10) + 'px,' + (-my * 8) + 'px)'; });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') {
        var f = [].slice.call(root.querySelectorAll('button, a[href]')).filter(function (n) { return n.offsetParent !== null; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () { if (opened) { sizeBg(); redrawLines(); } });
  }

  var pairs = [];
  function px(i) { return [STARS[i][2] / 100 * innerWidth, STARS[i][3] / 100 * innerHeight]; }
  function line(a, b, animate) {
    var p = px(a), q = px(b), l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', p[0]); l.setAttribute('y1', p[1]); l.setAttribute('x2', q[0]); l.setAttribute('y2', q[1]);
    svg.appendChild(l);
    if (animate && !RM) {
      var len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      l.style.strokeDasharray = len; l.style.strokeDashoffset = len; l.getBoundingClientRect();
      l.style.transition = 'stroke-dashoffset .6s ease-out'; l.style.strokeDashoffset = 0;
    }
  }
  function redrawLines() { svg.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight); svg.textContent = ''; pairs.forEach(function (x) { line(x[0], x[1], false); }); }

  function pick(i, btn) {
    var s = STARS[i], info = cardInfo(s[0]), first = visited.indexOf(i) < 0;
    window.dispatchEvent(new CustomEvent('rk:star', { detail: i }));
    if (first) {
      if (visited.length) { pairs.push([visited[visited.length - 1], i]); line(visited[visited.length - 1], i, true); }
      visited.push(i); btn.classList.add('lit');
      root.querySelector('.rk-sky-count').textContent = visited.length + ' of ' + STARS.length + ' connected';
      if (window.RK_SECRET) window.RK_SECRET.found('sky');
    }
    card.innerHTML = '<strong></strong><span class="rk-sky-cat"></span><p></p><button type="button" class="rk-sky-open">Open case study</button>';
    card.querySelector('strong').textContent = s[1];
    card.querySelector('.rk-sky-cat').textContent = info.cat;
    card.querySelector('p').textContent = info.desc;
    card.classList.add('on');
    card.querySelector('.rk-sky-open').addEventListener('click', function () { close(); if (window.RK_OPEN) window.RK_OPEN('#projects/' + s[0]); });
    if (visited.length === STARS.length && first) {
      line(visited[visited.length - 1], visited[0], true); pairs.push([visited[visited.length - 1], visited[0]]);
      root.classList.add('rk-sky-complete');
      var done = document.createElement('p'); done.className = 'rk-sky-done'; done.textContent = 'All ten connected. That is the whole sky.'; card.appendChild(done);
    }
  }

  function sizeBg() {
    var dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    bgc.width = w * dpr; bgc.height = h * dpr; bgc.style.width = w + 'px'; bgc.style.height = h + 'px';
    var c = bgc.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(220, (w * h) / 6500));
    bg = []; for (var i = 0; i < n; i++) bg.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.6 });
    paint(0);
  }
  function paint(t) {
    var c = bgc.getContext('2d'), w = innerWidth, h = innerHeight;
    c.clearRect(0, 0, w, h);
    bg.forEach(function (s) {
      var a = RM ? 0.7 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t / 1000 * s.s + s.p));
      c.globalAlpha = a; c.fillStyle = '#e9e6ff'; c.beginPath(); c.arc(s.x - mx * s.r * 6, s.y - my * s.r * 5, s.r, 0, 6.283); c.fill();
    });
    c.globalAlpha = 1;
    if (!RM && opened) raf = requestAnimationFrame(paint);
  }

  function open() {
    if (opened) return; if (!root) build();
    opened = true; lastFocus = document.activeElement; root.hidden = false;
    document.body.classList.add('rk-lock');
    requestAnimationFrame(function () { root.classList.add('is-open'); });
    sizeBg(); redrawLines(); if (!RM) raf = requestAnimationFrame(paint);
    setTimeout(function () { var b = root.querySelector('.rk-star'); if (b) b.focus(); }, 80);
  }
  function close() {
    if (!opened) return; opened = false; cancelAnimationFrame(raf);
    root.classList.remove('is-open'); document.body.classList.remove('rk-lock');
    setTimeout(function () { root.hidden = true; }, RM ? 0 : 220);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }
  window.RK_SKY = { open: open, close: close };
})();
