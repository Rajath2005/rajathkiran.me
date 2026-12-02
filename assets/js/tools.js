/**
 * Cursor with a personality: a pencil over body text, a highlighter over marked phrases, an eraser over the eraser on the desk,
 * plus ink dots that fade behind the pointer. Fine pointers only, and off for reduced motion.
 */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOOLS = {
    pencil: '<path d="M3 21l3.5-1 12-12a2.1 2.1 0 0 0-3-3l-12 12z" fill="#f4c542" stroke="#1f1d2b" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 21l1-3.5 2.5 2.5z" fill="#1f1d2b"/>',
    marker: '<path d="M4 21l1.5-4.5L16 6l3 3L8.5 19.5z" fill="#ffd45e" stroke="#1f1d2b" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 21h5" stroke="#1f1d2b" stroke-width="2.4" stroke-linecap="round"/>',
    eraser: '<path d="M3 17l9-9 6 6-5 5H7z" fill="#e8a2b3" stroke="#1f1d2b" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8l6 6" stroke="#1f1d2b" stroke-width="1.6"/>'
  };
  var TEXT = 'article.active p, article.active li, article.active .craft-hero-lede, .cs-block-text';
  var NOT = 'a, button, input, textarea, select, summary, [role="button"], .rk-desk-item, .rk-tile, .rk-scratch, ion-icon';
  var cursor, tool = '';

  function attach() {
    cursor = document.querySelector('.gurjot-cursor');
    if (!cursor) return false;
    Object.keys(TOOLS).forEach(function (k) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'rk-cur rk-cur--' + k); s.setAttribute('aria-hidden', 'true'); s.innerHTML = TOOLS[k];
      cursor.appendChild(s);
    });
    return true;
  }
  function set(t) {
    if (t === tool || !cursor) return; tool = t;
    if (t) cursor.setAttribute('data-tool', t); else cursor.removeAttribute('data-tool');
  }
  var tries = 0, iv = setInterval(function () { if (attach() || ++tries > 40) clearInterval(iv); }, 250);

  document.addEventListener('mouseover', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('.rk-desk-item[data-kind="eraser"]')) return set('eraser');
    if (t.closest('.rk-pad, .rk-term, .rk-sky, .rk-chat, .craft-pal, .project-modal-container.active')) return set('');
    if (t.closest('mark')) return set('marker');
    if (t.closest(NOT)) return set('');
    if (t.closest(TEXT)) return set('pencil');
    set('');
  });

  /* ink dots */
  if (RM) return;
  var c = document.createElement('canvas'); c.className = 'rk-ink'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  var ctx = c.getContext('2d'), dots = [], lx = -99, ly = -99, running = false;
  function fit() { var d = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  fit(); window.addEventListener('resize', fit);
  document.addEventListener('mousemove', function (e) {
    if (e.target.closest && e.target.closest('.rk-pad, .rk-term, .rk-sky, .rk-chat')) return;
    var dx = e.clientX - lx, dy = e.clientY - ly;
    if (dx * dx + dy * dy < 400) return; lx = e.clientX; ly = e.clientY;
    dots.push({ x: e.clientX + 3, y: e.clientY + 3, r: 1.6 + Math.random() * 1.6, t: performance.now() });
    if (dots.length > 40) dots.shift();
    if (!running) { running = true; requestAnimationFrame(tick); }
  });
  function tick(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    var col = getComputedStyle(document.body).getPropertyValue('--accent-purple').trim() || '#6c5ce7';
    dots = dots.filter(function (d) { return now - d.t < 800; });
    dots.forEach(function (d) { var a = 1 - (now - d.t) / 800; ctx.globalAlpha = a * 0.5; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (0.6 + a * 0.6), 0, 6.283); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (dots.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
})();
