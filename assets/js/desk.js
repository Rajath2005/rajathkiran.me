/**
 * The desk: stationery on the home page you can grab, throw and stack.
 * Small hand-written physics (gravity, bounce, friction, circle collisions). No library.
 * Desktop only: there is no empty space for it on a phone.
 */
(function () {
  var wide = window.matchMedia('(min-width: 1100px)');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = 0.55, BOUNCE = 0.45, AIR = 0.995, FLOOR_FRICTION = 0.86;

  var ART = {
    pencil: { w: 128, h: 18, r: 20, svg: '<svg viewBox="0 0 128 18" width="128" height="18" aria-hidden="true"><rect x="22" y="2" width="92" height="14" rx="2" fill="#f4c542" stroke="#1f1d2b" stroke-width="1.5"/><path d="M22 2L2 9l20 7z" fill="#f0d9b5" stroke="#1f1d2b" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 9l6-2.2v4.4z" fill="#1f1d2b"/><rect x="114" y="2" width="12" height="14" rx="2" fill="#e57b8f" stroke="#1f1d2b" stroke-width="1.5"/><rect x="108" y="2" width="6" height="14" fill="#c9ccd6" stroke="#1f1d2b" stroke-width="1.5"/><path d="M40 6h60M40 12h60" stroke="#1f1d2b" stroke-opacity=".25"/></svg>' },
    eraser: { w: 58, h: 30, r: 17, kind: 'eraser', svg: '<svg viewBox="0 0 58 30" width="58" height="30" aria-hidden="true"><rect x="1.5" y="1.5" width="55" height="27" rx="6" fill="#f3f0ea" stroke="#1f1d2b" stroke-width="1.5"/><rect x="26" y="1.5" width="30.5" height="27" rx="6" fill="#6c9bd8" stroke="#1f1d2b" stroke-width="1.5"/><path d="M26 1.5v27" stroke="#1f1d2b" stroke-width="1.5"/></svg>' },
    clip: { w: 30, h: 62, r: 22, svg: '<svg viewBox="0 0 30 62" width="30" height="62" aria-hidden="true"><path d="M9 40V12a6 6 0 0 1 12 0v36a9 9 0 0 1-18 0V16" fill="none" stroke="#1f1d2b" stroke-width="2.6" stroke-linecap="round"/><path d="M9 40V12a6 6 0 0 1 12 0v36a9 9 0 0 1-18 0V16" fill="none" stroke="#b9bfd0" stroke-width="1.2" stroke-linecap="round"/></svg>' },
    tape: { w: 64, h: 64, r: 32, svg: '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#f7d6e0" stroke="#1f1d2b" stroke-width="1.5"/><circle cx="32" cy="32" r="29" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="6 6"/><circle cx="32" cy="32" r="12" fill="#fbf8f1" stroke="#1f1d2b" stroke-width="1.5"/></svg>' },
    ruler: { w: 150, h: 26, r: 20, svg: '<svg viewBox="0 0 170 26" width="150" height="26" aria-hidden="true"><rect x="1.5" y="1.5" width="167" height="23" rx="3" fill="#cfe8dc" stroke="#1f1d2b" stroke-width="1.5"/><g stroke="#1f1d2b" stroke-width="1.2">' + (function () { var s = ''; for (var i = 0; i < 16; i++) { var x = 12 + i * 10; s += '<path d="M' + x + ' 1.5v' + (i % 5 === 0 ? 12 : 7) + '"/>'; } return s; })() + '</g></svg>' },
    star: { w: 54, h: 54, r: 24, svg: '<svg viewBox="0 0 54 54" width="54" height="54" aria-hidden="true"><path d="M27 4l6.2 14.6 15.8 1.4-12 10.4 3.6 15.4L27 37.8 13.4 45.8 17 30.4 5 20l15.8-1.4z" fill="#ffd45e" stroke="#1f1d2b" stroke-width="1.8" stroke-linejoin="round"/></svg>' }
  };
  var ORDER = ['ruler', 'pencil', 'tape', 'eraser', 'clip', 'star'];

  function init() {
    var about = document.querySelector('article.about');
    if (!about || about.querySelector('.rk-desk')) return;
    var desk = document.createElement('div');
    desk.className = 'rk-desk';
    desk.setAttribute('aria-hidden', 'true');
    desk.innerHTML = '<span class="rk-desk-edge"></span>';
    about.appendChild(desk);

    var items = ORDER.map(function (k, i) {
      var a = ART[k], n = document.createElement('div');
      n.className = 'rk-desk-item'; if (a.kind) n.setAttribute('data-kind', a.kind);
      n.style.width = a.w + 'px'; n.style.height = a.h + 'px'; n.innerHTML = a.svg;
      desk.appendChild(n);
      return { n: n, a: a, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, held: false, rest: false };
    });

    var W = 0, H = 0;
    function size() { var r = desk.getBoundingClientRect(); W = r.width; H = r.height; }
    size();
    window.addEventListener('resize', function () { size(); items.forEach(clamp); kick(); });

    // Drop in from above on load: one orchestrated moment.
    items.forEach(function (it, i) {
      it.x = W * (0.12 + (i / (items.length - 1)) * 0.72) - it.a.w / 2;
      it.y = RM ? H - it.a.h - 4 : -120 - i * 90;
      it.rot = (Math.random() - 0.5) * 80;
      it.vr = RM ? 0 : (Math.random() - 0.5) * 6;
      if (RM) it.rot = (i % 2 ? 1 : -1) * (6 + i * 5);
      render(it);
    });

    function render(it) {
      it.n.style.transform = 'translate3d(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px,0) rotate(' + it.rot.toFixed(1) + 'deg)';
    }
    function clamp(it) {
      it.x = Math.max(0, Math.min(W - it.a.w, it.x));
      it.y = Math.min(it.y, H - it.a.h - 2);
    }

    var raf = 0, running = false, last = 0, z = 1;
    function kick() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(step); } }

    function step(now) {
      var dt = Math.min(2, (now - last) / 16.67); last = now;
      var moving = false;
      items.forEach(function (it) {
        if (it.held) { moving = true; return; }
        it.vy += G * dt; it.vx *= AIR; it.vy *= AIR;
        it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
        var floor = H - it.a.h - 2, onFloor = false;
        if (it.y >= floor) { it.y = floor; if (Math.abs(it.vy) > 1.2) it.vy = -it.vy * BOUNCE; else it.vy = 0; it.vx *= FLOOR_FRICTION; it.vr *= FLOOR_FRICTION; onFloor = true; }
        if (it.x < 0) { it.x = 0; it.vx = -it.vx * BOUNCE; }
        if (it.x > W - it.a.w) { it.x = W - it.a.w; it.vx = -it.vx * BOUNCE; }
        if (onFloor && Math.abs(it.vx) < 0.05 && Math.abs(it.vr) < 0.1 && it.vy === 0) { it.vx = 0; it.vr = 0; }
        else moving = true;
      });
      // circle collisions: gentle shove so things stack and nudge each other
      for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
        var a = items[i], b = items[j];
        var ax = a.x + a.a.w / 2, ay = a.y + a.a.h / 2, bx = b.x + b.a.w / 2, by = b.y + b.a.h / 2;
        var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 0.01, min = a.a.r + b.a.r;
        if (d < min) {
          var nx = dx / d, ny = dy / d, push = (min - d) / 2;
          if (!a.held) { a.x -= nx * push; a.y -= ny * push; a.vx -= nx * 0.4; a.vy -= ny * 0.2; }
          if (!b.held) { b.x += nx * push; b.y += ny * push; b.vx += nx * 0.4; b.vy += ny * 0.2; }
          moving = true;
        }
      }
      items.forEach(function (it) { if (it.x < 0) it.x = 0; if (it.x > W - it.a.w) it.x = W - it.a.w; render(it); });
      if (moving) raf = requestAnimationFrame(step); else running = false;
    }

    // Grab, carry, throw
    items.forEach(function (it) {
      var g = null;
      it.n.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        var r = desk.getBoundingClientRect();
        g = { dx: e.clientX - r.left - it.x, dy: e.clientY - r.top - it.y, pts: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
        it.held = true; it.vx = it.vy = it.vr = 0; it.n.classList.add('held'); it.n.setPointerCapture(e.pointerId);
        z += 1; it.n.style.zIndex = z; kick();
      });
      it.n.addEventListener('pointermove', function (e) {
        if (!g) return;
        var r = desk.getBoundingClientRect();
        it.x = Math.max(0, Math.min(W - it.a.w, e.clientX - r.left - g.dx));
        it.y = Math.max(-40, Math.min(H - it.a.h - 2, e.clientY - r.top - g.dy));
        g.pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (g.pts.length > 5) g.pts.shift();
      });
      var release = function () {
        if (!g) return;
        var p = g.pts, a = p[0], b = p[p.length - 1], dt = Math.max(16, b.t - a.t) / 16.67;
        it.vx = Math.max(-34, Math.min(34, (b.x - a.x) / dt)); it.vy = Math.max(-34, Math.min(34, (b.y - a.y) / dt));
        it.vr = it.vx * 0.6;
        var speed = Math.sqrt(it.vx * it.vx + it.vy * it.vy);
        if (speed > 14 && window.RK_SECRET) window.RK_SECRET.found('toss');
        g = null; it.held = false; it.n.classList.remove('held'); kick();
      };
      it.n.addEventListener('pointerup', release); it.n.addEventListener('pointercancel', release);
    });

    kick();
  }

  var started = false;
  function maybe() { if (!started && wide.matches) { started = true; init(); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybe); else maybe();
  if (wide.addEventListener) wide.addEventListener('change', maybe);
})();
