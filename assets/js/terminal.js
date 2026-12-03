/**
 * Terminal: press ` (backtick) anywhere. Works as a real shortcut menu (open projects, switch tabs, theme)
 * and has a few jokes. Every answer about Rajath comes from the same facts as the Resume tab.
 */
(function () {
  var EMAIL = 'rajathajeru@gmail.com';
  var PROJECTS = [
    ['ayudost-ai', 'AyuDost AI', 'RAG chatbot for Ayurvedic care (Pinecone, MongoDB, Gemini)'],
    ['shramik-nyay', 'Shramik-Nyay', 'Voice wage-claim assistant in Hindi, Kannada, English'],
    ['copd-detection-severity-classification', 'COPD detection', 'Respiratory-sound screening, 87.73% accuracy'],
    ['mediq-health-platform', 'MediQ Health Platform', 'Healthcare web app'],
    ['highly-available-web-app', 'Highly Available Web App', 'Compute Engine with HTTP(S) load balancing'],
    ['microservices-on-gke', 'Microservices on GKE', 'GKE microservices lab'],
    ['event-driven-system', 'Event-Driven System', 'Cloud lab'],
    ['ml-lab', 'ML Lab', 'Machine learning lab'],
    ['react-lab', 'React Lab', 'React lab'],
    ['sitexar', 'Sitexar', 'Web project']
  ];
  // Use the real card text so the list never drifts from the Projects tab.
  var slugOf = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  function syncDescriptions() {
    document.querySelectorAll('section.projects .project-item').forEach(function (li) {
      var t = li.querySelector('.project-title'), d = li.querySelector('.project-desc');
      if (!t || !d) return;
      var slug = slugOf(t.textContent), text = d.textContent.trim().replace(/\s+/g, ' ');
      if (text.length > 78) text = text.slice(0, 77).replace(/\s+\S*$/, '') + '…';
      var hit = PROJECTS.filter(function (p) { return p[0] === slug; })[0];
      if (hit) hit[2] = text;
      else if (slug !== 'github-profile') PROJECTS.push([slug, t.textContent.trim(), text]);
    });
  }
  var TABS = ['about', 'resume', 'projects', 'blog', 'contact'];
  var FORTUNES = [
    'It works on my machine. Ship the machine.',
    'There are two hard things: cache invalidation, naming things, and off-by-one errors.',
    'A good commit message is a letter to a stranger who is you in six months.',
    'Read the error message. Then read it again, slowly.',
    'The fastest code is the code that never runs.',
    'Weeks of coding can save you hours of planning.'
  ];
  var CUP = ['    ( (', '     ) )', '  .______.', '  |      |]', '  \\      /', '   `----\'', ''];
  var root, out, input, open_ = false, hist = [], hi = 0, lastFocus = null, tried = 0;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function line(html, cls) { var d = document.createElement('div'); d.className = 'rk-t-line' + (cls ? ' ' + cls : ''); d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; return d; }
  function pre(lines) { var d = document.createElement('pre'); d.className = 'rk-t-pre'; d.textContent = lines.join('\n'); out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function theme(m) {
    var dark = document.body.getAttribute('data-theme') === 'dark';
    var want = m === 'toggle' ? (dark ? 'light' : 'dark') : m;
    var b = document.querySelector('[data-set-theme="' + want + '"]'); if (b) b.click();
    return want;
  }
  function go(h) { close(); if (window.RK_OPEN) window.RK_OPEN(h); }
  function findProject(q) {
    q = q.toLowerCase().trim(); if (!q) return null;
    return PROJECTS.filter(function (p) { return p[0] === q || p[1].toLowerCase() === q; })[0] ||
      PROJECTS.filter(function (p) { return p[0].indexOf(q) >= 0 || p[1].toLowerCase().indexOf(q) >= 0; })[0] || null;
  }

  var CMD = {
    help: function () {
      line('Commands:');
      [['whoami', 'who is this'], ['projects', 'list projects'], ['open &lt;name&gt;', 'open a case study, e.g. open ayudost'], ['go &lt;tab&gt;', 'about, resume, projects, blog, contact'],
        ['skills', 'what he works with'], ['contact', 'email and links'], ['theme [light|dark]', 'switch theme'], ['sky', 'open the night sky'],
        ['doodle', 'open the doodle pad'], ['sound [on|off]', 'small synthesised sounds'], ['secrets', 'see what you have found'], ['clear', 'clear the screen'], ['exit', 'close (or press Esc)']].forEach(function (r) {
        line('<span class="rk-t-k">' + r[0] + '</span><span class="rk-t-d">' + r[1] + '</span>', 'rk-t-row');
      });
      line('<span class="rk-t-dim">A few others are hidden. Tab completes.</span>');
    },
    whoami: function () { line('Rajath Kiran A. B.E. Computer Science student at VCET Puttur (VTU, 2027 batch, CGPA 8.9). Cloud, AI/ML and full stack.'); },
    projects: function () {
      syncDescriptions();
      PROJECTS.forEach(function (p) { line('<span class="rk-t-k">' + esc(p[0].split('-').slice(0, 2).join('-')) + '</span><span class="rk-t-d">' + esc(p[1]) + ': ' + esc(p[2]) + '</span>', 'rk-t-row'); });
      line('<span class="rk-t-dim">Type open &lt;name&gt; to read one.</span>');
    },
    ls: function () { CMD.projects(); },
    open: function (a) {
      var p = findProject(a);
      if (!p) { line('No project called "' + esc(a || '') + '". Try <span class="rk-t-k">projects</span>.', 'rk-t-err'); return; }
      line('Opening ' + esc(p[1]) + '…'); setTimeout(function () { go('#projects/' + p[0]); }, RM ? 0 : 350);
    },
    go: function (a) {
      a = (a || '').toLowerCase();
      if (TABS.indexOf(a) < 0) { line('Pick one of: ' + TABS.join(', ') + '.', 'rk-t-err'); return; }
      line('Going to ' + a + '…'); setTimeout(function () { go('#' + a); }, RM ? 0 : 300);
    },
    skills: function () {
      [['Languages', 'C, C++, Python, Java, JavaScript'], ['Full stack', 'React.js, Node.js, Express.js, REST APIs, MySQL, PostgreSQL, MongoDB'],
        ['ML', 'PyTorch, audio signal processing'], ['Cloud', 'Google Cloud (Compute Engine, load balancing, GKE labs), 68 Arcade badges'], ['Tools', 'Git, GitHub, Docker, Netlify, Three.js']].forEach(function (r) {
        line('<span class="rk-t-k">' + r[0] + '</span><span class="rk-t-d">' + esc(r[1]) + '</span>', 'rk-t-row');
      });
    },
    contact: function () {
      line('Email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>');
      line('GitHub <a href="https://github.com/Rajath2005" target="_blank" rel="noopener noreferrer">github.com/Rajath2005</a>');
      line('LinkedIn <a href="https://www.linkedin.com/in/rajath-kiran/" target="_blank" rel="noopener noreferrer">linkedin.com/in/rajath-kiran</a>');
    },
    theme: function (a) {
      a = (a || 'toggle').toLowerCase();
      if (['light', 'dark', 'toggle'].indexOf(a) < 0) { line('Use: theme light | dark', 'rk-t-err'); return; }
      line('Theme: ' + theme(a) + '.');
    },
    sky: function () { line('Looking up…'); setTimeout(function () { close(); if (window.RK_SKY) window.RK_SKY.open(); }, RM ? 0 : 350); },
    doodle: function () { line('Fetching a pen…'); setTimeout(function () { close(); window.RK_DOODLE && window.RK_DOODLE.open(); }, RM ? 0 : 350); },
    secrets: function () {
      var l = window.RK_SECRET ? window.RK_SECRET.list() : [];
      line(l.filter(function (s) { return s.done; }).length + ' of ' + l.length + ' found.');
      l.forEach(function (s) { line((s.done ? '[x] ' : '[ ] ') + esc(s.done ? s.name : s.hint), s.done ? '' : 'rk-t-dim'); });
    },
    sound: function (a) {
      if (!window.RK_SOUND) return; a = (a || 'toggle').toLowerCase();
      var v = a === 'on' ? window.RK_SOUND.set(true) : a === 'off' ? window.RK_SOUND.set(false) : window.RK_SOUND.toggle();
      line('Sounds ' + (v ? 'on' : 'off') + '.');
    },
    clear: function () { out.textContent = ''; },
    exit: function () { close(); },
    date: function () { line(new Date().toString()); },
    echo: function (a) { line(esc(a || '')); },
    coffee: function () {
      pre(CUP.slice(0, 6)); line('Brewing… done. Productivity +40%. Sleep -100%.');
      if (window.RK_SECRET) window.RK_SECRET.found('coffee');
    },
    fortune: function () { line(esc(FORTUNES[Math.floor(Math.random() * FORTUNES.length)])); },
    cowsay: function (a) {
      var t = (a || 'moo').slice(0, 40), bar = new Array(t.length + 3).join('-');
      pre([' ' + bar, '< ' + t + ' >', ' ' + bar, '        \\   ^__^', '         \\  (oo)\\_______', '            (__)\\       )\\/\\', '                ||----w |', '                ||     ||']);
    },
    sudo: function () { line('visitor is not in the sudoers file. This incident will be reported to nobody.', 'rk-t-err'); },
    rm: function () { line('Nice try. Everything here is committed.', 'rk-t-err'); },
    hello: function () { line('Hi. Type <span class="rk-t-k">help</span> to see what I can do.'); },
    hi: function () { CMD.hello(); }
  };
  var NAMES = Object.keys(CMD);

  function run(raw) {
    var txt = raw.trim();
    line('<span class="rk-t-p">$</span> ' + esc(raw), 'rk-t-cmd');
    if (!txt) return;
    hist.push(txt); hi = hist.length;
    var sp = txt.split(/\s+/), c = sp[0].toLowerCase(), arg = txt.slice(sp[0].length).trim();
    if (CMD[c]) { CMD[c](arg); return; }
    var near = NAMES.filter(function (n) { return n.indexOf(c) === 0; })[0];
    line('command not found: ' + esc(c) + (near ? '. Did you mean <span class="rk-t-k">' + near + '</span>?' : '. Try <span class="rk-t-k">help</span>.'), 'rk-t-err');
    if (++tried === 3) line('<span class="rk-t-dim">Stuck? help lists everything.</span>');
  }

  function build() {
    root = document.createElement('div');
    root.className = 'rk-term'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Terminal');
    root.innerHTML = '<div class="rk-term-scrim" data-close></div><div class="rk-term-win">' +
      '<div class="rk-term-bar"><span class="rk-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="rk-term-title">visitor@rajathkiran.me: ~</span>' +
      '<button type="button" class="rk-term-x" data-close aria-label="Close terminal">' + (window.RK_ICON ? window.RK_ICON('close', 18) : '×') + '</button></div>' +
      '<div class="rk-term-out" role="log" aria-live="polite" tabindex="-1"></div>' +
      '<form class="rk-term-form"><label for="rk-term-in" class="rk-term-p">$</label>' +
      '<input id="rk-term-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command"></form></div>';
    document.body.appendChild(root);
    out = root.querySelector('.rk-term-out'); input = root.querySelector('input');
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) close();
      else if (!window.getSelection().toString() && !e.target.closest('a')) input.focus();
    });
    root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; run(v); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); input.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
      else if (e.key === 'Tab') {
        e.preventDefault(); var v = input.value.trim().toLowerCase();
        if (v.indexOf(' ') < 0) { var m = NAMES.filter(function (n) { return n.indexOf(v) === 0; }); if (m.length === 1) input.value = m[0] + ' '; }
        else if (/^open\s/.test(v)) { var q = v.slice(5), p = PROJECTS.filter(function (x) { return x[0].indexOf(q) === 0 || x[1].toLowerCase().indexOf(q) === 0; })[0]; if (p) input.value = 'open ' + p[0]; }
      } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); CMD.clear(); }
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    });
  }

  function open() {
    if (open_) return; if (!root) build();
    open_ = true; lastFocus = document.activeElement; root.hidden = false;
    requestAnimationFrame(function () { root.classList.add('is-open'); });
    document.body.classList.add('rk-lock');
    if (!out.children.length) {
      line('<span class="rk-t-dim">rajathkiran.me shell. Type <b>help</b>.</span>');
      line('Welcome. This is a real shortcut menu: try <span class="rk-t-k">open ayudost</span> or <span class="rk-t-k">theme dark</span>.');
    }
    setTimeout(function () { input.focus(); }, 40);
    if (window.RK_SECRET) window.RK_SECRET.found('terminal');
  }
  function close() {
    if (!open_) return; open_ = false; root.classList.remove('is-open'); document.body.classList.remove('rk-lock');
    setTimeout(function () { root.hidden = true; }, RM ? 0 : 180);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }
  window.RK_TERMINAL = { open: open, close: close };

  document.addEventListener('keydown', function (e) {
    if (e.key !== '`' && e.key !== '~') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, typing = t && (['INPUT', 'TEXTAREA', 'SELECT'].indexOf(t.tagName) >= 0 || t.isContentEditable);
    if (typing && !(root && root.contains(t))) return;
    e.preventDefault(); open_ ? close() : open();
  });
})();
