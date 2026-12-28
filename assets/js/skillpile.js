/**
 * Skill pile: resume skills as chips that fall, stack and can be thrown. Pick one to see where it was used.
 * Chips are real buttons in a list, so keyboard and screen-reader users get the same information.
 * Small box physics, no library; fewer chips on phones; a plain wrapped list with reduced motion.
 */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SKILLS = [
    ['Python', 'COPD detection models and the Shramik-Nyay backend.'],
    ['React.js', 'AyuDost and the COPD inference web app.'],
    ['PyTorch', 'The COPD screening and severity models.'],
    ['Node.js', 'AyuDost REST APIs.'],
    ['Google Cloud', '68 Arcade badges, Gold League, plus Compute Engine and load-balancing labs.'],
    ['Pinecone', 'Vector search in the AyuDost RAG pipeline.'],
    ['Gemini', 'AyuDost answers and its hallucination check.'],
    ['PostgreSQL', 'The main AyuDost database.'],
    ['MongoDB', 'Keyword search in the AyuDost RAG pipeline.'],
    ['JavaScript', 'This portfolio, written without a framework.'],
    ['Docker', 'Listed on the resume under tools.'],
    ['Git', 'AyuDost is managed through pull requests.'],
    ['Express.js', 'AyuDost REST APIs.'],
    ['REST APIs', 'AyuDost back end.'],
    ['WebSockets', 'Live audio streaming in Shramik-Nyay.'],
    ['Java', 'Qspiders course in C, data structures and Java.'],
    ['C++', 'Coursework and problem solving.'],
    ['GKE', 'Microservices labs on Google Kubernetes Engine.']
  ];
  var TINTS = ['#e6e1ff', '#d4f1e2', '#ffe1d6', '#fff0c2', '#cfe0ff'];

  function init() {
    var drawer = document.querySelector('.rk-drawer');
    if (!drawer || drawer.querySelector('.rk-pile')) return;
    var small = window.matchMedia('(max-width: 639px)').matches;
    var list = SKILLS.slice(0, small ? 12 : SKILLS.length);
    var sockets = SKILLS.find(function (skill) { return skill[0] === 'WebSockets'; });
    if (!list.includes(sockets)) list.unshift(sockets);
    var wrap = document.createElement('div');
    wrap.className = 'rk-pile' + (RM ? ' is-static' : '');
    wrap.innerHTML = '<div class="rk-pile-head"><h4>Skill pile</h4><p>Drag them, throw them, or pick one to see where I used it.</p>' +
      '<button type="button" class="rk-pile-shake">Drop again</button></div><ul class="rk-pile-box"></ul>' +
      '<div class="rk-pile-info" aria-live="polite" aria-atomic="true"><p>Nothing picked yet.</p></div>';
    drawer.appendChild(wrap);
    var box = wrap.querySelector('.rk-pile-box'), info = wrap.querySelector('.rk-pile-info'), shake = wrap.querySelector('.rk-pile-shake');

    var note = info.querySelector('p');
    var proof = document.createElement('a');
    proof.className = 'rk-skill-proof';
    proof.href = '#projects/shramik-nyay';
    proof.innerHTML = '<img width="76" height="89" alt="" loading="lazy" src="assets/images/Shramik-Nyay-demo.webp">' +
      '<span><strong>WebSockets</strong><span class="rk-proof-note"></span><b>Read case study →</b></span>';
    proof.querySelector('.rk-proof-note').textContent = sockets[1];
    proof.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !window.RK_OPEN) return;
      event.preventDefault();
      window.RK_OPEN(proof.hash);
    });
    info.appendChild(proof);

    var items = list.map(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'rk-chip3'; b.textContent = s[0]; b.style.background = TINTS[i % TINTS.length];
      li.appendChild(b); box.appendChild(li);
      return { li: li, b: b, why: s[1], name: s[0], x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, held: false, tilt: ((i * 7) % 9) - 4 };
    });
    function say(it) {
      items.forEach(function (o) { o.b.setAttribute('aria-pressed', String(o === it)); });
      var showProof = it.name === sockets[0];
      info.classList.toggle('has-proof', showProof);
      if (!showProof) {
        var label = document.createElement('strong');
        label.textContent = it.name + ': ';
        note.replaceChildren(label, it.why);
      }
      window.dispatchEvent(new CustomEvent('rk:star', { detail: items.indexOf(it) }));
    }
    items.forEach(function (it) { it.b.addEventListener('click', function (event) { if (!event.detail || !it.moved) say(it); }); });
    if (RM) {
      shake.hidden = true;
      // Static chips can still receive a mouse click after a drag.
      var socketChip = items.find(function (it) { return it.name === sockets[0]; });
      socketChip.b.addEventListener('pointerdown', function (start) {
        socketChip.moved = false;
        socketChip.b.onpointermove = function (event) {
          if (event.buttons && Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 6) socketChip.moved = true;
        };
      });
      return;
    }

    var W = 0, H = 0, running = false, still = 0, z = 1;
    function measure() { W = box.clientWidth; H = box.clientHeight; items.forEach(function (it) { it.w = it.li.offsetWidth; it.h = it.li.offsetHeight; }); }
    function drop() {
      measure();
      items.forEach(function (it, i) {
        it.x = Math.random() * Math.max(1, W - it.w); it.y = -60 - i * 46; it.vx = (Math.random() - 0.5) * 3; it.vy = 0;
      });
      kick();
    }
    function render(it) { it.li.style.transform = 'translate3d(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px,0) rotate(' + it.tilt + 'deg)'; }
    function kick() { still = 0; if (!running) { running = true; requestAnimationFrame(step); } }
    function walls(it) {
      if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx) * 0.4; }
      if (it.x > W - it.w) { it.x = W - it.w; it.vx = -Math.abs(it.vx) * 0.4; }
      if (it.y > H - it.h) { it.y = H - it.h; it.vy = it.vy > 3 ? -it.vy * 0.28 : 0; it.vx *= 0.82; }
    }
    function step() {
      var energy = 0;
      items.forEach(function (it) {
        it.px = it.x; it.py = it.y;
        if (!it.held) { it.vy += 0.5; it.vx *= 0.99; it.x += it.vx; it.y += it.vy; walls(it); }
      });
      for (var pass = 0; pass < 4; pass++) {
        for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
          var a = items[i], b = items[j];
          var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox <= 0 || oy <= 0) continue;
          var wa = a.held ? 0 : b.held ? 1 : 0.5, wb = 1 - wa;
          if (ox < oy) { var sx = a.x + a.w / 2 < b.x + b.w / 2 ? 1 : -1; a.x -= sx * ox * wa; b.x += sx * ox * wb; var vx = (a.vx + b.vx) / 2; a.vx = b.vx = vx * 0.8; }
          else {
            var upper = a.y + a.h / 2 < b.y + b.h / 2 ? a : b, lower = upper === a ? b : a;
            var share = upper.held ? 0 : (lower.held || lower.y >= H - lower.h - 0.5) ? 1 : 0.5;
            upper.y -= oy * share; lower.y += oy * (1 - share);
            if (upper.vy > lower.vy) { upper.vy = Math.min(0, lower.vy); upper.vx *= 0.9; }
          }
        }
        items.forEach(function (it) { if (!it.held) walls(it); });
      }
      items.forEach(function (it) { energy += Math.abs(it.x - it.px) + Math.abs(it.y - it.py) + (it.held ? 1 : 0); render(it); });
      still = energy < 0.6 ? still + 1 : 0;
      if (still < 40) requestAnimationFrame(step); else running = false;
    }

    items.forEach(function (it) {
      var g = null;
      it.b.addEventListener('pointerdown', function (e) {
        var r = box.getBoundingClientRect();
        g = { dx: e.clientX - r.left - it.x, dy: e.clientY - r.top - it.y, sx: e.clientX, sy: e.clientY, pts: [[e.clientX, e.clientY, performance.now()]] };
        it.moved = false; it.held = true; it.vx = it.vy = 0; it.li.style.zIndex = ++z; it.b.setPointerCapture(e.pointerId); kick();
      });
      it.b.addEventListener('pointermove', function (e) {
        if (!g) return; var r = box.getBoundingClientRect();
        if (Math.abs(e.clientX - g.sx) + Math.abs(e.clientY - g.sy) > 6) it.moved = true;
        it.x = Math.max(0, Math.min(W - it.w, e.clientX - r.left - g.dx)); it.y = Math.max(0, Math.min(H - it.h, e.clientY - r.top - g.dy));
        g.pts.push([e.clientX, e.clientY, performance.now()]); if (g.pts.length > 5) g.pts.shift(); kick();
      });
      var up = function () {
        if (!g) return; var p = g.pts[0], q = g.pts[g.pts.length - 1], dt = Math.max(16, q[2] - p[2]) / 16.67;
        it.vx = Math.max(-22, Math.min(22, (q[0] - p[0]) / dt)); it.vy = Math.max(-22, Math.min(22, (q[1] - p[1]) / dt));
        g = null; it.held = false; kick();
      };
      it.b.addEventListener('pointerup', up); it.b.addEventListener('pointercancel', up);
      // keyboard focus lifts the chip above its neighbours so the ring is visible
      it.b.addEventListener('focus', function () { it.li.style.zIndex = ++z; });
    });
    shake.addEventListener('click', drop);
    window.addEventListener('resize', function () { measure(); items.forEach(walls); kick(); });
    // fall only when the visitor can see it happen
    items.forEach(function (it) { it.li.style.transform = 'translate3d(0,-200px,0)'; });
    if (!('IntersectionObserver' in window)) { drop(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); drop(); } }, { threshold: 0.35 });
    io.observe(box);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
