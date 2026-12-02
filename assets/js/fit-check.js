/**
 * Role fit check.
 * Paste a job description (or pick a sample) and see, in seconds, which of the skills it names Rajath has
 * real evidence for, which only partly, and which are not on his resume. It also picks the projects worth
 * opening first and writes a short intro the visitor can copy.
 *
 * Everything runs in the browser against the same data as the Resume tab (window.RK_DATA from resume-studio.js).
 * No model is involved, so nothing here can be invented: every "have" points at a resume item.
 */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- vocabulary ---------- */
  // have: the skill name must exist in a resume item's `skills` (or `via` names the item ids that prove it)
  var HAVE = [
    ['JavaScript', /\b(javascript|ecmascript|js)\b/i], ['React.js', /\breact(\.?js)?\b/i], ['Node.js', /\bnode(\.?js)?\b/i],
    ['Express.js', /\bexpress(\.?js)?\b/i], ['REST APIs', /\brest(ful)?\b|\bapis?\b/i], ['Python', /\bpython\b/i],
    ['Java', /\bjava\b(?!\s*script)/i], ['C++', /c\+\+/i], ['C', /(^|[^A-Za-z+#.])C(?![A-Za-z+#])/],
    ['PyTorch', /\bpy ?torch\b/i], ['MySQL', /\bmysql\b/i], ['PostgreSQL', /\bpostgres(ql)?\b/i], ['MongoDB', /\bmongo(db)?\b/i],
    ['Git', /\bgit\b/i], ['GitHub', /\bgithub\b/i], ['Docker', /\bdocker\b|\bcontainers?\b/i], ['HTML5', /\bhtml5?\b/i], ['CSS3', /\bcss3?\b/i],
    ['Data Structures & Algorithms', /data structures?|algorithms?|\bdsa\b/i], ['OOP', /\boop\b|object[- ]oriented/i],
    ['Operating Systems', /operating systems?/i], ['Computer Networks', /computer networks?|\bnetworking\b/i],
    ['DBMS', /\bdbms\b|\bsql\b|relational databases?/i], ['Audio Signal Processing', /signal processing|\baudio\b/i],
    ['Pinecone', /pinecone|vector (db|database|search)/i], ['Gemini', /\bgemini\b/i], ['WebSockets', /websockets?/i],
    ['Netlify', /netlify/i], ['Three.js', /three\.?js|webgl/i], ['WordPress', /wordpress/i], ['SDLC', /\bsdlc\b|software development life ?cycle/i]
  ];
  // Named by a project rather than a skill chip
  var VIA = [
    ['RAG and LLM apps', /\brag\b|retrieval[- ]augmented|\bllms?\b|generative ai|\bgen ?ai\b/i, ['ayudost'], 'Built a 10-step RAG pipeline (AyuDost) with Pinecone, keyword search and a Gemini check.'],
    ['Machine learning', /machine learning|deep learning|\bml\b|neural networks?|computer vision/i, ['copd'], 'COPD detection: EfficientNetB0-BiLSTM-Attention and ResNet-18 models, 87.73% screening accuracy.'],
    ['Speech and voice', /speech|voice|\bstt\b|\btts\b/i, ['shramik'], 'Shramik-Nyay: voice claims in Hindi, Kannada and English over WebSockets.'],
    ['CI/CD', /ci\/?cd|continuous (integration|delivery)|github actions|pipelines?/i, ['ayudost'], 'AyuDost is managed through Git pull requests and CI/CD.']
  ];
  var PARTIAL = [
    ['Google Cloud', /\b(gcp|google cloud)\b/i, '68 Arcade badges (Gold League) plus Compute Engine, load-balancing and GKE labs. No production cloud job yet.', 'highly-available-web-app'],
    ['Kubernetes', /kubernetes|\bk8s\b|\bgke\b/i, 'GKE microservice labs only; no production cluster.', 'microservices-on-gke'],
    ['Figma and UI design', /\bfigma\b|ui\/?ux|prototyp/i, 'Figma prototypes and UI work are on the Projects tab; not on the resume skill list.', null]
  ];
  var GAP = ['TypeScript', 'AWS', 'Azure', 'Terraform', 'Spring Boot', 'Django', 'Flask', 'FastAPI', 'Next.js', 'Angular', 'Vue', 'GraphQL', 'Redis', 'Kafka',
    'TensorFlow', 'scikit-learn', 'Pandas', 'NumPy', 'Jenkins', 'Linux', 'Go', 'Rust', 'C#', '.NET', 'Android', 'Kotlin', 'Swift', 'Flutter',
    'React Native', 'Tailwind', 'PHP', 'Ruby', 'Scala', 'Spark', 'Airflow', 'Selenium'];
  var GAP_RE = {
    'Next.js': /next\.?js/i, 'Vue': /\bvue(\.?js)?\b/i, 'Angular': /\bangular/i, 'Go': /\bgolang\b|\bgo\b(?= (lang|developer|services|backend))/i, 'C#': /c#/i, '.NET': /\.net\b/i,
    'React Native': /react native/i, 'Spring Boot': /spring( ?boot)?/i, 'scikit-learn': /scikit[- ]?learn|sklearn/i, 'AWS': /\baws\b|amazon web services/i,
    'Tailwind': /tailwind/i, 'Rust': /\brust\b/i, 'Spark': /\bapache spark\b|\bpyspark\b|\bspark\b/i
  };
  var PROJECT_LINK = { ayudost: 'ayudost-ai', copd: 'copd-detection-severity-classification', shramik: 'shramik-nyay' };

  var SAMPLES = [
    { label: 'Cloud intern', text: 'Cloud Engineering Intern. You will help deploy and monitor services on Google Cloud (Compute Engine, load balancing, GKE). Requirements: Docker, Kubernetes, Linux, CI/CD with GitHub Actions, Python scripting, Terraform is a plus.' },
    { label: 'AI/ML intern', text: 'AI/ML Intern. Build and evaluate models for healthcare data. Requirements: Python, PyTorch or TensorFlow, signal processing, machine learning fundamentals, experience with RAG and LLM applications, Git. Pandas and NumPy preferred.' },
    { label: 'Full-stack intern', text: 'Full-Stack Developer Intern. React.js and Node.js with Express, REST APIs, MySQL or PostgreSQL, TypeScript preferred, Git and GitHub, Docker basics, strong data structures and algorithms.' }
  ];

  /* ---------- matching ---------- */
  function data() { return window.RK_DATA && window.RK_DATA.ITEMS ? window.RK_DATA : null; }
  function itemsWithSkill(items, skill) { return items.filter(function (i) { return i.skills && i.skills.indexOf(skill) >= 0; }); }
  function pickProof(list) {
    return list.filter(function (i) { return i.lane === 'proj' || i.lane === 'work'; })[0] || list[0];
  }

  function analyse(text, items, groups) {
    var found = [], seen = {}, listed = {};
    (groups || []).forEach(function (g) { g.skills.forEach(function (k) { listed[k] = 1; }); });
    function add(o) { if (!seen[o.name]) { seen[o.name] = 1; found.push(o); } }
    HAVE.forEach(function (h) {
      if (!h[1].test(text)) return;
      var list = itemsWithSkill(items, h[0]);
      if (list.length) add({ kind: 'have', name: h[0], item: pickProof(list), count: list.length });
      else if (listed[h[0]]) add({ kind: 'partial', name: h[0], note: 'On his resume skills list, but no project on the site shows it yet.' });
    });
    VIA.forEach(function (v) {
      if (!v[1].test(text)) return;
      var it = items.filter(function (i) { return v[2].indexOf(i.id) >= 0; })[0];
      if (it) add({ kind: 'have', name: v[0], item: it, note: v[3], count: 1 });
    });
    PARTIAL.forEach(function (p) { if (p[1].test(text)) add({ kind: 'partial', name: p[0], note: p[2], slug: p[3] }); });
    GAP.forEach(function (g) {
      var re = GAP_RE[g] || new RegExp('(^|[^A-Za-z])' + g.replace(/[.+*?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', 'i');
      if (re.test(text)) add({ kind: 'gap', name: g });
    });
    return found;
  }

  function topProjects(found, items) {
    var score = {};
    found.forEach(function (f) {
      if (f.kind !== 'have') return;
      var ids = f.name && f.item ? [f.item.id] : [];
      // every project that carries this skill gets credit, not just the one shown as proof
      itemsWithSkill(items, f.name).forEach(function (i) { ids.push(i.id); });
      ids.filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (id) { score[id] = (score[id] || 0) + 1; });
    });
    return items.filter(function (i) { return (i.lane === 'proj' || i.lane === 'work') && score[i.id]; })
      .map(function (i) { return { item: i, n: score[i.id] }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
  }

  function domain(text) {
    var d = [['cloud', /cloud|devops|gcp|infrastructure|kubernetes/gi], ['AI and ML', /machine learning|\bml\b|\bai\b|deep learning|llm|rag|model/gi],
      ['front-end', /front[- ]?end|react|ui\b|css/gi], ['back-end', /back[- ]?end|api|server|database/gi], ['full-stack', /full[- ]?stack/gi]];
    var best = null, bn = 0;
    d.forEach(function (x) { var n = (text.match(x[1]) || []).length; if (n > bn) { bn = n; best = x[0]; } });
    return best;
  }

  function verdict(have, partial, total) {
    var r = (have + partial * 0.5) / total;
    if (r >= 0.7) return { cls: 'good', title: 'Strong match', line: 'Most of what this role names is on his resume with a project behind it.' };
    if (r >= 0.4) return { cls: 'part', title: 'Partial match', line: 'About half of it is covered with evidence. The rest is below, stated plainly.' };
    return { cls: 'weak', title: 'Narrow match', line: 'Only a few of the named skills are on his resume. Here is what he can speak to.' };
  }

  function intro(found, projects, dom) {
    var have = found.filter(function (f) { return f.kind === 'have'; }).slice(0, 4);
    var gaps = found.filter(function (f) { return f.kind === 'gap'; }).slice(0, 3);
    var s = 'Hi, I am Rajath Kiran A, a B.E. Computer Science student at VCET Puttur (VTU, 2027 batch, CGPA 8.9). ';
    if (have.length) s += 'For this ' + (dom ? dom + ' ' : '') + 'role, I have hands-on evidence for ' + have.map(function (h) { return h.name; }).join(', ') + '. ';
    if (projects.length) s += 'The work to look at first: ' + projects.map(function (p) { return p.item.title.split(',')[0]; }).join('; ') + '. ';
    if (gaps.length) s += 'I have not used ' + gaps.map(function (g) { return g.name; }).join(', ') + ' yet. ';
    s += 'Portfolio: https://rajathkiran.me. Email: rajathajeru@gmail.com.';
    return s;
  }

  /* ---------- UI ---------- */
  var root, lastFocus, built = false, onKey;

  function build() {
    if (built) return;
    built = true;
    root = document.createElement('div');
    root.id = 'rk-fit';
    root.className = 'rk-fit';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'rk-fit-title');
    root.innerHTML =
      '<div class="rk-fit-scrim" data-close></div>' +
      '<div class="rk-fit-sheet">' +
      '<header class="rk-fit-head"><div><h2 id="rk-fit-title">Check fit for a role</h2>' +
      '<p>Paste a job description. You get the skills it names, which ones Rajath has evidence for, and which he does not. Nothing is sent anywhere.</p></div>' +
      '<button type="button" class="rk-fit-x" data-close aria-label="Close"><ion-icon name="close-outline"></ion-icon></button></header>' +
      '<div class="rk-fit-body"><div class="rk-fit-in">' +
      '<label for="rk-fit-text" class="rk-fit-label">Job description</label>' +
      '<textarea id="rk-fit-text" rows="9" placeholder="Paste the requirements here"></textarea>' +
      '<div class="rk-fit-samples" role="group" aria-label="Sample job descriptions"><span>Or try a sample:</span></div>' +
      '<button type="button" class="rk-fit-go" id="rk-fit-go">Check fit</button></div>' +
      '<div class="rk-fit-out" id="rk-fit-out" aria-live="polite"><p class="rk-fit-empty">Results appear here.</p></div></div></div>';
    document.body.appendChild(root);
    var samples = root.querySelector('.rk-fit-samples');
    SAMPLES.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rk-fit-chip'; b.textContent = s.label;
      b.addEventListener('click', function () { var t = root.querySelector('#rk-fit-text'); t.value = s.text; run(); });
      samples.appendChild(b);
    });
    root.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    root.querySelector('#rk-fit-go').addEventListener('click', run);
    root.querySelector('#rk-fit-text').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run(); });
  }

  function proofLine(f) {
    if (f.note) return f.note;
    var i = f.item;
    return i.title.split(',')[0] + (i.years ? ' (' + i.years + ')' : '') + (f.count > 1 ? ', and ' + (f.count - 1) + ' more' : '');
  }

  function openItem(id) {
    close();
    var slug = PROJECT_LINK[id];
    if (window.RK_OPEN) window.RK_OPEN(slug ? '#projects/' + slug : '#resume');
  }

  function run() {
    var text = root.querySelector('#rk-fit-text').value.trim();
    var out = root.querySelector('#rk-fit-out');
    var d = data();
    if (!d) { out.innerHTML = '<p class="rk-fit-empty">Still loading his resume data. Try again in a moment.</p>'; return; }
    if (text.length < 25) { out.innerHTML = '<p class="rk-fit-empty">Paste a longer description, or pick a sample.</p>'; return; }
    var found = analyse(text, d.ITEMS, d.SKILL_GROUPS);
    if (!found.length) { out.innerHTML = '<p class="rk-fit-empty">No specific skills recognised in that text. Paste the requirements section, with the tools and languages named.</p>'; return; }
    var have = found.filter(function (f) { return f.kind === 'have'; });
    var partial = found.filter(function (f) { return f.kind === 'partial'; });
    var gap = found.filter(function (f) { return f.kind === 'gap'; });
    var v = verdict(have.length, partial.length, found.length);
    var projects = topProjects(found, d.ITEMS);
    var dom = domain(text);
    var pct = Math.round(((have.length + partial.length * 0.5) / found.length) * 100);

    var h = '<div class="rk-fit-verdict ' + v.cls + '"><strong>' + v.title + '</strong><span>' + esc(v.line) + '</span>' +
      '<div class="rk-fit-meter" role="img" aria-label="' + have.length + ' covered, ' + partial.length + ' partly, ' + gap.length + ' not on the resume"><i style="--w:' + pct + '%"></i></div>' +
      '<small>' + found.length + ' skills recognised: ' + have.length + ' with evidence, ' + partial.length + ' partly, ' + gap.length + ' not on his resume.</small></div>';

    if (have.length) {
      h += '<h3>Evidence he has</h3><ul class="rk-fit-list">' + have.map(function (f) {
        return '<li><span class="rk-fit-tick" aria-hidden="true"><ion-icon name="checkmark-circle-outline"></ion-icon></span><div><b>' + esc(f.name) + '</b><span>' + esc(proofLine(f)) + '</span></div></li>';
      }).join('') + '</ul>';
    }
    if (partial.length) {
      h += '<h3>Partly</h3><ul class="rk-fit-list">' + partial.map(function (f) {
        return '<li><span class="rk-fit-half" aria-hidden="true"></span><div><b>' + esc(f.name) + '</b><span>' + esc(f.note) + '</span></div></li>';
      }).join('') + '</ul>';
    }
    if (gap.length) {
      h += '<h3>Not on his resume</h3><p class="rk-fit-gaps">' + gap.map(function (f) { return '<span>' + esc(f.name) + '</span>'; }).join('') + '</p>';
    }
    if (projects.length) {
      h += '<h3>Open these first</h3><div class="rk-fit-projects">' + projects.map(function (p) {
        return '<button type="button" data-open="' + esc(p.item.id) + '"><b>' + esc(p.item.title.split(',')[0]) + '</b><span>' + p.n + ' matching skill' + (p.n > 1 ? 's' : '') + '</span></button>';
      }).join('') + '</div>';
    }
    var pitch = intro(found, projects, dom);
    h += '<h3>Intro you can paste</h3><textarea class="rk-fit-pitch" readonly rows="5" aria-label="Intro you can paste">' + esc(pitch) + '</textarea>' +
      '<div class="rk-fit-actions"><button type="button" class="rk-fit-copy">Copy intro</button><a href="mailto:rajathajeru@gmail.com?subject=' + encodeURIComponent('About the ' + (dom || '') + ' role') + '">Email Rajath</a></div>';
    out.innerHTML = h;
    out.querySelectorAll('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openItem(b.getAttribute('data-open')); }); });
    var copy = out.querySelector('.rk-fit-copy');
    copy.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(pitch).then(function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy intro'; }, 1500); });
    });
    var m = out.querySelector('.rk-fit-meter i');
    if (m) { m.style.width = '0'; requestAnimationFrame(function () { requestAnimationFrame(function () { m.style.width = pct + '%'; }); }); }
  }

  function open() {
    build();
    lastFocus = document.activeElement;
    root.classList.add('is-open');
    document.body.classList.add('rk-fit-lock');
    try { history.replaceState(null, '', '#fit'); } catch (e) { /* ignore */ }
    var ta = root.querySelector('#rk-fit-text');
    setTimeout(function () { ta.focus(); }, 30);
    onKey = function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(root.querySelectorAll('button, textarea, a[href]')).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
  }
  function close() {
    if (!root || !root.classList.contains('is-open')) return;
    root.classList.remove('is-open');
    document.body.classList.remove('rk-fit-lock');
    document.removeEventListener('keydown', onKey, true);
    if (location.hash === '#fit') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  window.RK_FIT = { open: open, close: close, _analyse: analyse };
  window.addEventListener('hashchange', function () { if (location.hash === '#fit') open(); });
  if (location.hash === '#fit') setTimeout(open, 900);
})();
