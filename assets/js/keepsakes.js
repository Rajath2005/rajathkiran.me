/**
 * Keepsakes: the secrets tracker, the "desk drawer" section on the About page, the scratch card and the doodle pad.
 * Loaded before desk.js, terminal.js and sky.js, which report their secrets through window.RK_SECRET.
 */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'rk_secrets_v1';
  var SECRETS = [
    { id: 'toss', name: 'Threw something off the desk', hint: 'The desk on the home page is not just decoration.' },
    { id: 'terminal', name: 'Opened the terminal', hint: 'Press the backtick key.' },
    { id: 'coffee', name: 'Ran out of coffee', hint: 'The terminal knows what developers run on.' },
    { id: 'sky', name: 'Looked at the night sky', hint: 'Ten projects, ten stars.' },
    { id: 'scratch', name: 'Scratched the card', hint: 'There is a card in the desk drawer.' },
    { id: 'doodle', name: 'Left a doodle', hint: 'The pens live in the desk drawer too.' },
    { id: 'pages', name: 'Turned every page', hint: 'Visit all five tabs.' }
  ];
  var found = [];
  try { found = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(found)) found = []; } catch (e) { found = []; }

  var el = function (tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  var ICON = {
    sound: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    pencil: '<path d="M17 3l4 4L7 21H3v-4L17 3z"/><path d="M14 6l4 4"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>'
  };
  var svg = function (n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICON[n] + '</svg>'; };
  window.RK_ICON = svg;

  /* ---------- toast + secrets ---------- */
  function toast(msg) {
    var t = el('div', 'rk-toast'); t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('in'); });
    setTimeout(function () { t.classList.remove('in'); setTimeout(function () { t.remove(); }, 300); }, 3600);
  }
  function refreshCount() {
    document.querySelectorAll('.rk-secrets-count').forEach(function (n) {
      n.textContent = found.length + ' of ' + SECRETS.length + ' small secrets found';
    });
  }
  function found1(id) {
    var s = SECRETS.filter(function (x) { return x.id === id; })[0];
    if (!s || found.indexOf(id) >= 0) return;
    found.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(found)); } catch (e) { /* ignore */ }
    refreshCount();
    toast(found.length === SECRETS.length
      ? 'All ' + SECRETS.length + ' found. Thanks for looking around.'
      : 'Secret found: ' + s.name + ' (' + found.length + ' of ' + SECRETS.length + ')');
    window.dispatchEvent(new CustomEvent('rk:secret', { detail: { id: id, count: found.length } }));
  }
  window.RK_SECRET = {
    found: found1,
    list: function () { return SECRETS.map(function (s) { return { id: s.id, name: s.name, hint: s.hint, done: found.indexOf(s.id) >= 0 }; }); },
    count: function () { return found.length; },
    total: SECRETS.length
  };

  // "Turned every page": visit all five tabs
  var seen = { about: 1 };
  document.querySelectorAll('[data-nav-link]').forEach(function (l) {
    l.addEventListener('click', function () {
      seen[l.textContent.trim().toLowerCase()] = 1;
      if (Object.keys(seen).length >= 5) found1('pages');
    });
  });

  /* ---------- scratch card ---------- */
  function buildScratch() {
    var wrap = el('div', 'rk-scratch');
    wrap.innerHTML =
      '<div class="rk-scratch-under"><span class="rk-scratch-k">A line that is not on the front page</span>' +
      '<p>IEEE I2 CONNECT-2K24 winner, and a two-time VTU Code360 topper.</p></div>' +
      '<canvas class="rk-scratch-foil" aria-hidden="true"></canvas>' +
      '<button type="button" class="rk-scratch-skip">Just show me</button>';
    var canvas = wrap.querySelector('canvas'), ctx = canvas.getContext('2d'), skip = wrap.querySelector('.rk-scratch-skip');
    var done = false, w = 0, h = 0, drawing = false, last = null, ticks = 0;

    function paint() {
      var r = wrap.getBoundingClientRect(); w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#c9c3d6'); g.addColorStop(.5, '#e4e0ee'); g.addColorStop(1, '#bdb6cf');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = .18; ctx.strokeStyle = '#6c5ce7'; ctx.lineWidth = 1;
      for (var i = -h; i < w; i += 9) { ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = '#4a4560'; ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Scratch here', w / 2, h / 2 - 2);
      ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillText('with a finger or the mouse', w / 2, h / 2 + 18);
    }
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function scratch(a, b) {
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    function cleared() {
      var d = ctx.getImageData(0, 0, canvas.width, canvas.height).data, n = 0, total = 0;
      for (var i = 3; i < d.length; i += 64) { total++; if (d[i] === 0) n++; }
      return n / total;
    }
    function reveal() {
      if (done) return; done = true;
      wrap.classList.add('is-done'); skip.hidden = true;
      window.RK_SECRET.found('scratch');
    }
    canvas.addEventListener('pointerdown', function (e) { if (done) return; drawing = true; last = pos(e); scratch(last, last); canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing || done) return;
      var p = pos(e); scratch(last, p); last = p;
      if (++ticks % 6 === 0 && cleared() > 0.5) reveal();
    });
    var stop = function () { drawing = false; if (!done && cleared() > 0.5) reveal(); };
    canvas.addEventListener('pointerup', stop); canvas.addEventListener('pointercancel', stop);
    skip.addEventListener('click', reveal);
    paint();
    if (window.ResizeObserver) { var rw = 0; new ResizeObserver(function () { if (!done && Math.abs(wrap.clientWidth - rw) > 2) { rw = wrap.clientWidth; paint(); } }).observe(wrap); }
    return wrap;
  }

  /* ---------- doodle pad ---------- */
  var pad;
  function buildPad() {
    var colours = [['Ink', '#1f1d2b'], ['Purple', '#6c5ce7'], ['Red', '#d63c3c'], ['Green', '#1f9d6a'], ['Gold', '#e0a100']];
    pad = el('div', 'rk-pad');
    pad.setAttribute('role', 'dialog'); pad.setAttribute('aria-modal', 'true'); pad.setAttribute('aria-label', 'Doodle pad');
    pad.hidden = true;
    pad.innerHTML =
      '<div class="rk-pad-scrim" data-close></div><div class="rk-pad-sheet">' +
      '<div class="rk-pad-bar"><strong>Doodle pad</strong>' +
      '<div class="rk-pad-tools" role="group" aria-label="Pen colour">' + colours.map(function (c, i) {
        return '<button type="button" class="rk-dpen' + (i === 1 ? ' on' : '') + '" data-c="' + c[1] + '" style="--c:' + c[1] + '" aria-label="' + c[0] + ' pen" aria-pressed="' + (i === 1) + '"></button>';
      }).join('') + '</div>' +
      '<label class="rk-pad-size">Size <input type="range" min="2" max="14" value="4" aria-label="Pen size"></label>' +
      '<button type="button" class="rk-pad-btn" data-undo>' + svg('undo', 18) + '<span>Undo</span></button>' +
      '<button type="button" class="rk-pad-btn" data-clear>' + svg('trash', 18) + '<span>Clear</span></button>' +
      '<button type="button" class="rk-pad-btn rk-pad-save" data-save>' + svg('download', 18) + '<span>Save PNG</span></button>' +
      '<button type="button" class="rk-pad-x" data-close aria-label="Close doodle pad">' + svg('close', 22) + '</button></div>' +
      '<div class="rk-pad-paper"><canvas aria-label="Drawing area. Use a mouse, finger or pen to draw." role="img"></canvas>' +
      '<p class="rk-pad-prompt">Draw anything. A rubber duck, your tech stack, or the bug that got away.</p></div></div>';
    document.body.appendChild(pad);

    var canvas = pad.querySelector('canvas'), ctx = canvas.getContext('2d'), paper = pad.querySelector('.rk-pad-paper');
    var strokes = [], cur = null, colour = '#6c5ce7', size = 4, opened = false;
    var lastFocus = null;

    function layout() {
      var r = paper.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw();
    }
    function line(s) {
      if (!s.p.length) return;
      ctx.strokeStyle = s.c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (s.p.length === 1) { ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.p[0].x, s.p[0].y, s.w / 2, 0, 6.283); ctx.fill(); return; }
      for (var i = 1; i < s.p.length; i++) {
        var a = s.p[i - 1], b = s.p[i];
        ctx.lineWidth = s.w * (0.55 + 0.9 * (b.f || .5));
        ctx.beginPath(); ctx.moveTo((i > 1 ? (a.x + s.p[i - 2].x) / 2 : a.x), (i > 1 ? (a.y + s.p[i - 2].y) / 2 : a.y));
        ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); ctx.stroke();
      }
    }
    var prompt = pad.querySelector('.rk-pad-prompt');
    function redraw() { ctx.clearRect(0, 0, canvas.width, canvas.height); strokes.forEach(line); prompt.hidden = strokes.length > 0; }
    function pt(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, f: e.pressure && e.pressure !== .5 ? e.pressure : .5 }; }

    canvas.addEventListener('pointerdown', function (e) {
      cur = { c: colour, w: size, p: [pt(e)] }; strokes.push(cur); prompt.hidden = true; canvas.setPointerCapture(e.pointerId); line(cur);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!cur) return; cur.p.push(pt(e));
      var n = cur.p.length; if (n >= 2) { var s = { c: cur.c, w: cur.w, p: cur.p.slice(Math.max(0, n - 3)) }; line(s); }
    });
    var end = function () { if (cur) { cur = null; window.RK_SECRET.found('doodle'); } };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

    pad.querySelectorAll('.rk-dpen').forEach(function (b) {
      b.addEventListener('click', function () {
        colour = b.getAttribute('data-c');
        pad.querySelectorAll('.rk-dpen').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      });
    });
    pad.querySelector('input[type=range]').addEventListener('input', function (e) { size = +e.target.value; });
    pad.querySelector('[data-undo]').addEventListener('click', function () { strokes.pop(); redraw(); });
    pad.querySelector('[data-clear]').addEventListener('click', function () { strokes = []; redraw(); });
    pad.querySelector('[data-save]').addEventListener('click', function () {
      var out = document.createElement('canvas'), r = canvas.getBoundingClientRect();
      out.width = canvas.width; out.height = canvas.height; var c = out.getContext('2d'), k = canvas.width / r.width;
      c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, out.width, out.height);
      c.strokeStyle = 'rgba(108,92,231,.12)'; c.lineWidth = 1;
      for (var y = 32 * k; y < out.height; y += 32 * k) { c.beginPath(); c.moveTo(0, y); c.lineTo(out.width, y); c.stroke(); }
      c.drawImage(canvas, 0, 0);
      c.fillStyle = 'rgba(31,29,43,.55)'; c.font = (13 * k) + 'px "Plus Jakarta Sans", system-ui, sans-serif'; c.textAlign = 'right';
      c.fillText('drawn on rajathkiran.me', out.width - 16 * k, out.height - 14 * k);
      out.toBlob(function (b) {
        if (!b) return; var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-doodle.png';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      });
    });

    var onKey = function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); strokes.pop(); redraw(); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(pad.querySelectorAll('button, input')).filter(function (n) { return n.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    pad.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    function open() {
      if (opened) return; opened = true; lastFocus = document.activeElement; pad.hidden = false;
      requestAnimationFrame(function () { pad.classList.add('is-open'); layout(); });
      document.body.classList.add('rk-lock'); document.addEventListener('keydown', onKey, true);
      setTimeout(function () { var b = pad.querySelector('.rk-dpen.on'); if (b) b.focus(); }, 60);
    }
    function close() {
      if (!opened) return; opened = false; pad.classList.remove('is-open');
      document.body.classList.remove('rk-lock'); document.removeEventListener('keydown', onKey, true);
      setTimeout(function () { pad.hidden = true; }, RM ? 0 : 200);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    window.addEventListener('resize', function () { if (opened) layout(); });
    return { open: open, close: close };
  }
  var padApi;
  window.RK_DOODLE = { open: function () { if (!padApi) padApi = buildPad(); padApi.open(); } };

  /* ---------- the desk drawer section ---------- */
  function buildDrawer() {
    var about = document.querySelector('article.about');
    if (!about || about.querySelector('.rk-drawer')) return;
    var s = el('section', 'rk-drawer');
    s.setAttribute('aria-labelledby', 'rk-drawer-h');
    s.innerHTML = '<div class="rk-drawer-head"><h3 id="rk-drawer-h">The desk drawer</h3>' +
      '<p>A few small things to play with. <span class="rk-secrets-count"></span>.<span class="rk-kbd-hint"> Press <kbd>`</kbd> anywhere for a terminal.</span></p></div>' +
      '<div class="rk-drawer-grid"></div>';
    var grid = s.querySelector('.rk-drawer-grid');
    grid.appendChild(buildScratch());
    [['doodle', 'pencil', 'Doodle pad', 'Draw on a page and save it as a picture.'],
     ['sky', 'moon', 'Night sky', 'Ten projects as stars. Connect them.'],
     ['terminal', 'terminal', 'Terminal', 'Type help. It works as a shortcut menu too.'],
     ['sound', 'sound', 'Sounds', 'Page turns, stars and thuds. Off until you turn it on.']].forEach(function (t) {
      var b = el('button', 'rk-tile', '<span class="rk-tile-ico">' + svg(t[1], 26) + '</span><span class="rk-tile-t">' + t[2] + '</span><span class="rk-tile-d">' + t[3] + '</span>');
      b.type = 'button';
      b.addEventListener('click', function () {
        if (t[0] === 'doodle') window.RK_DOODLE.open();
        else if (t[0] === 'sky' && window.RK_SKY) window.RK_SKY.open();
        else if (t[0] === 'terminal' && window.RK_TERMINAL) window.RK_TERMINAL.open();
        else if (t[0] === 'sound' && window.RK_SOUND) window.RK_SOUND.toggle();
      });
      if (t[0] === 'sound') { b.setAttribute('data-rk-sound', ''); b.setAttribute('aria-pressed', 'false'); b.querySelector('.rk-tile-t').insertAdjacentHTML('beforeend', ' <span class="rk-sound-state">' + (window.RK_SOUND && window.RK_SOUND.get() ? 'On' : 'Off') + '</span>'); if (window.RK_SOUND && window.RK_SOUND.get()) b.setAttribute('aria-pressed', 'true'); }
      grid.appendChild(b);
    });
    about.appendChild(s);
    refreshCount();
    mobilePill();
    contactActions();
  }
  // Contact: the quickest ways to reach him, above the form.
  function contactActions() {
    var form = document.querySelector('article.contact .contact-form');
    if (!form || document.querySelector('.rk-quick')) return;
    var wrap = el('section', 'rk-quick');
    wrap.setAttribute('aria-label', 'Quick ways to reach Rajath');
    wrap.innerHTML = '<button type="button" class="craft-cta-pill" data-quick="email"><span>Copy email</span></button>' +
      '<a class="craft-ghost-pill" href="mailto:rajathajeru@gmail.com"><span>Write an email</span></a>' +
      '<button type="button" class="craft-ghost-pill" data-quick="resume"><span>Download resume</span></button>' +
      '<a class="craft-ghost-pill" href="https://www.linkedin.com/in/rajath-kiran/" target="_blank" rel="noopener noreferrer"><span>LinkedIn</span></a>' +
      '<a class="craft-ghost-pill" href="https://github.com/Rajath2005" target="_blank" rel="noopener noreferrer"><span>GitHub</span></a>';
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-quick]'); if (!b) return;
      if (b.getAttribute('data-quick') === 'email') window.dispatchEvent(new CustomEvent('rk:action', { detail: 'copy_email' }));
      else { var a = document.querySelector('a.resume-btn[download]'); if (a) a.click(); }
    });
    form.parentNode.insertBefore(wrap, form);
  }
  // Phones and tablets have no desk, so give the drawer a visible way in from the hero.
  function mobilePill() {
    var tries = 0, iv = setInterval(function () {
      var row = document.querySelector('.craft-cta-row');
      if (row && !row.querySelector('.rk-drawer-pill')) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'craft-ghost-pill rk-drawer-pill'; b.innerHTML = '<span>Play with the desk drawer</span>';
        b.addEventListener('click', function () { var d = document.querySelector('.rk-drawer'); if (d) d.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });
        row.appendChild(b); clearInterval(iv);
      } else if (++tries > 40) clearInterval(iv);
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildDrawer); else buildDrawer();
})();
