/**
 * The desk: developer odds and ends (rubber duck, code block, keycap, mug, git branch) you can grab, throw and stack.
 * Small hand-written physics (gravity, bounce, friction, circle collisions). No library.
 * Desktop only: there is no empty space for it on a phone.
 */
(function () {
  var wide = window.matchMedia('(min-width: 1100px)');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = 0.55, BOUNCE = 0.45, AIR = 0.995, FLOOR_FRICTION = 0.86;

  // Developer desk: a rubber duck, a code block, a tag, a keycap, a coffee mug and a git branch.
  var ART = {
    duck: { w: 64, h: 60, r: 30, svg: '<svg viewBox="0 0 64 60" width="64" height="60" aria-hidden="true"><ellipse cx="30" cy="40" rx="25" ry="16" fill="#ffd45e" stroke="#1f1d2b" stroke-width="1.6"/><circle cx="40" cy="19" r="13" fill="#ffd45e" stroke="#1f1d2b" stroke-width="1.6"/><path d="M51 17l11 4-11 5z" fill="#ff9f43" stroke="#1f1d2b" stroke-width="1.6" stroke-linejoin="round"/><circle cx="43" cy="16" r="2.2" fill="#1f1d2b"/><path d="M14 38c7 8 19 8 24 0" fill="none" stroke="#1f1d2b" stroke-width="1.6" stroke-linecap="round"/></svg>' },
    braces: { w: 80, h: 56, r: 36, svg: '<svg viewBox="0 0 80 56" width="80" height="56" aria-hidden="true"><rect x="1.5" y="1.5" width="77" height="53" rx="12" fill="#e6e1ff" stroke="#1f1d2b" stroke-width="1.6"/><text x="40" y="38" font-size="30" font-family="JetBrains Mono, ui-monospace, monospace" font-weight="700" text-anchor="middle" fill="#1f1d2b">{ }</text></svg>' },
    tag: { w: 92, h: 46, r: 38, svg: '<svg viewBox="0 0 92 46" width="92" height="46" aria-hidden="true"><rect x="1.5" y="1.5" width="89" height="43" rx="10" fill="#d4f1e2" stroke="#1f1d2b" stroke-width="1.6"/><text x="46" y="31" font-size="22" font-family="JetBrains Mono, ui-monospace, monospace" font-weight="700" text-anchor="middle" fill="#1f1d2b">&lt;/&gt;</text></svg>' },
    key: { w: 66, h: 64, r: 31, svg: '<svg viewBox="0 0 66 64" width="66" height="64" aria-hidden="true"><rect x="1.5" y="3" width="63" height="59" rx="11" fill="#2a2840" stroke="#1f1d2b" stroke-width="1.6"/><rect x="7" y="6" width="52" height="46" rx="8" fill="#f3f0ea" stroke="#1f1d2b" stroke-width="1.4"/><text x="33" y="35" font-size="15" font-family="JetBrains Mono, ui-monospace, monospace" font-weight="700" text-anchor="middle" fill="#1f1d2b">Esc</text></svg>' },
    mug: { w: 66, h: 62, r: 30, svg: '<svg viewBox="0 0 66 62" width="66" height="62" aria-hidden="true"><path d="M20 12c-3 4 3 6 0 10M30 10c-3 4 3 6 0 10" fill="none" stroke="#1f1d2b" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/><path d="M8 26h38v18a12 12 0 0 1-12 12H20A12 12 0 0 1 8 44z" fill="#cfe0ff" stroke="#1f1d2b" stroke-width="1.6" stroke-linejoin="round"/><path d="M46 31h4a8 8 0 0 1 0 16h-5" fill="none" stroke="#1f1d2b" stroke-width="1.6"/><text x="27" y="47" font-size="13" font-family="JetBrains Mono, ui-monospace, monospace" font-weight="700" text-anchor="middle" fill="#1f1d2b">git</text></svg>' },
    branch: { w: 62, h: 62, r: 30, svg: '<svg viewBox="0 0 62 62" width="62" height="62" aria-hidden="true"><circle cx="31" cy="31" r="29" fill="#ffe1d6" stroke="#1f1d2b" stroke-width="1.6"/><path d="M22 18v26M22 36c0-8 18-2 18-14" fill="none" stroke="#1f1d2b" stroke-width="2.2" stroke-linecap="round"/><circle cx="22" cy="17" r="4.5" fill="#fff" stroke="#1f1d2b" stroke-width="1.8"/><circle cx="22" cy="45" r="4.5" fill="#fff" stroke="#1f1d2b" stroke-width="1.8"/><circle cx="40" cy="21" r="4.5" fill="#fff" stroke="#1f1d2b" stroke-width="1.8"/></svg>' }
  };
  var ORDER = ['braces', 'duck', 'key', 'mug', 'tag', 'branch'];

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
      return { n: n, a: a, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, held: false, tilt: (i % 2 ? 1 : -1) * (2 + (i * 3) % 7) };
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
        if (it.y >= floor) { it.y = floor; if (Math.abs(it.vy) > 1.2) { if (Math.abs(it.vy) > 4) window.dispatchEvent(new CustomEvent('rk:thud', { detail: Math.abs(it.vy) })); it.vy = -it.vy * BOUNCE; } else it.vy = 0; it.vx *= FLOOR_FRICTION; it.vr *= FLOOR_FRICTION; onFloor = true; }
        if (it.x < 0) { it.x = 0; it.vx = -it.vx * BOUNCE; }
        if (it.x > W - it.a.w) { it.x = W - it.a.w; it.vx = -it.vx * BOUNCE; }
        if (onFloor && Math.abs(it.vx) < 0.4 && it.vy === 0) {
          // come to rest upright (with a small casual tilt) so the lettering stays readable
          var target = Math.round(it.rot / 360) * 360 + it.tilt, diff = target - it.rot;
          it.vr = 0; it.vx = Math.abs(it.vx) < 0.05 ? 0 : it.vx;
          if (Math.abs(diff) > 0.3) { it.rot += diff * 0.14 * dt; moving = true; } else { it.rot = target; if (it.vx) moving = true; }
        } else moving = true;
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
