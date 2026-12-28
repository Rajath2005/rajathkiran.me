/**
 * Signature motion, kept to two moments:
 *   1. Cards tilt toward the pointer with a paper-glare (mouse only).
 *   2. A pen line down the About page that draws as you scroll and pins each section.
 * Everything here is skipped for reduced motion, and the tilt is skipped without a fine pointer.
 */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. tilt + glare ---------- */
  function tilt(el) {
    if (el.classList.contains('rk-tilt')) return;
    el.classList.add('rk-tilt');
    var glare = document.createElement('span');
    glare.className = 'rk-glare';
    glare.setAttribute('aria-hidden', 'true');
    el.appendChild(glare);
    var raf = 0;
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || reduce.matches) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
    });
    el.addEventListener('pointerleave', function () {
      cancelAnimationFrame(raf);
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  }
  function initTilt() {
    if (reduce.matches || !fine) return;
    document.querySelectorAll('.craft-proof-card, .service-item, .testimonials-item .content-card, .coding-profile-item, .certificate-item, section.projects .project-item > a[data-project-url]').forEach(tilt);
  }

  /* ---------- 2. About pen line ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function initPen() {
    var art = document.querySelector('article.about');
    if (!art) return;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'rk-pen');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var ghost = document.createElementNS(SVGNS, 'path');
    ghost.setAttribute('class', 'rk-pen-ghost');
    var ink = document.createElementNS(SVGNS, 'path');
    ink.setAttribute('class', 'rk-pen-ink');
    ink.setAttribute('pathLength', '1');
    svg.appendChild(ghost); svg.appendChild(ink);
    art.style.position = 'relative';
    art.appendChild(svg);
    var pins = [];
    var wide = window.matchMedia('(min-width: 900px)');

    function layout() {
      if (!wide.matches || !art.classList.contains('active')) return;
      var box = art.getBoundingClientRect();
      if (box.height < 400) return;
      var heads = art.querySelectorAll('.service-title, .testimonials-title, .coding-profiles-title, .craft-footer-eyebrow');
      var ys = [];
      heads.forEach(function (h) { var r = h.getBoundingClientRect(); if (r.height) ys.push(Math.round(r.top - box.top + r.height / 2)); });
      if (!ys.length) return;
      var x = 14, d = 'M' + x + ' 150';
      var prev = 150;
      ys.forEach(function (y, i) {
        var mid = (prev + y) / 2, sway = i % 2 ? -7 : 7;
        d += ' C' + (x + sway) + ' ' + (prev + (y - prev) * 0.3) + ' ' + (x - sway) + ' ' + (mid + (y - prev) * 0.2) + ' ' + x + ' ' + y;
        prev = y;
      });
      svg.setAttribute('viewBox', '0 0 40 ' + Math.round(box.height));
      svg.style.height = box.height + 'px';
      ghost.setAttribute('d', d); ink.setAttribute('d', d);
      pins.forEach(function (p) { p.el.remove(); });
      pins = ys.map(function (y) {
        var c = document.createElementNS(SVGNS, 'circle');
        c.setAttribute('class', 'rk-pen-pin'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 5);
        svg.appendChild(c); return { el: c, y: y };
      });
      draw(box);
    }
    function draw(box) {
      var lastY = pins.length ? pins[pins.length - 1].y : box.height;
      var reach = (window.innerHeight * 0.6 - box.top) - 150;           // how far down the line the viewport has reached
      var p = reduce.matches ? 1 : Math.max(0, Math.min(1, reach / Math.max(1, lastY - 150)));
      ink.style.strokeDashoffset = String(1 - p);
      pins.forEach(function (pin) { pin.el.classList.toggle('is-on', reduce.matches || window.innerHeight * 0.6 - box.top >= pin.y); });
    }
    layout();
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking || reduce.matches || !wide.matches || !art.classList.contains('active')) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; draw(art.getBoundingClientRect()); });
    }, { passive: true });
    reduce.addEventListener('change', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(art);
    else window.addEventListener('resize', layout);
  }

  function start() {
    initTilt();
    reduce.addEventListener('change', initTilt);
    initPen();
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
