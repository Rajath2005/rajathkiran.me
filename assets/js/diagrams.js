// Case-study evidence and interactive system diagrams.
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Each column is a stage. Two nodes in one column are parallel paths.
  const D = {
    'ayudost-ai': {
      title: 'How AyurChat answers',
      note: 'A simplified view of the 10-step pipeline. Follow a sample question through both search paths.',
      stages: [
        [['Question', '“Pain in my head”', 'The same question goes to two searches. One looks for related ideas and the other for matching words.']],
        [['Pinecone', 'Vector search', 'A search by meaning can find a passage about “headache” even when the question uses different words.'],
         ['MongoDB', 'Keyword search', 'In parallel, the keyword search looks for words such as “pain” and “head”. It can preserve exact terms that a similarity search might overlook.']],
        [['Gemini', 'Draft answer', 'Gemini uses passages from both searches to draft an answer. The retrieval step gives the model source material to draw on.']],
        [['Review', 'Claim check', 'Gemini checks the draft for unsupported claims. A second pass can still miss errors.']],
        [['AyurChat', 'Display answer', 'The app shows the reviewed response. This walkthrough illustrates the request path without generating medical advice.']]
      ]
    },
    'copd-detection-severity-classification': {
      title: 'From a breath sound to a result',
      note: 'ICBHI 2017 · 920 recordings · 6,898 respiratory cycles. Explore how the two models use the same features.',
      stages: [
        [['Recording', '16 kHz audio', 'Resampling puts every recording on the same time scale. One second of sound becomes 16,000 samples.']],
        [['Cycles', 'Segment audio', 'The dataset marks the start and end of each respiratory cycle. A patient-level split keeps each person’s cycles together, avoiding overlap between training and test sets.']],
        [['Log-Mel', '128 bands', 'A spectrogram maps energy across time and frequency. A sustained tone appears as a ridge, like the one in the synthetic example above.']],
        [['EfficientNetB0', 'Screening', 'The screening model combines EfficientNetB0, a bidirectional LSTM and attention to distinguish COPD from healthy recordings. Reported accuracy was 87.73%.'],
         ['ResNet-18', 'Severity', 'A separate model classifies severity across four GOLD classes. Its 91.58% accuracy describes a different task from screening.']],
        [['React app', 'Inference', 'The web interface presents model results. The scores above are dataset metrics, not a diagnosis for an individual recording.']]
      ]
    },
    'shramik-nyay': {
      title: 'From a spoken claim to a checked form',
      note: 'Follow the sample wage claim from the recording above. The calculation uses fixed, unit-tested rules.',
      stages: [
        [['Voice', 'Intake', 'A worker answers nine questions in the sample conversation. The assistant supports Hindi, Kannada and English.']],
        [['WebSocket', 'PCM audio', 'The Python backend streams audio in chunks so speech processing can begin before the whole recording arrives.']],
        [['Transcript', 'Speech to text', 'Gnani AI transcribes the answers. In the sample, the key figures are 18 days of work, ₹700 per day and ₹2,000 already paid.']],
        [['Rules module', 'Wage balance', '18 × ₹700 − ₹2,000 = ₹10,600. The rules module calculates this estimate so the same inputs always give the same balance.']],
        [['Form A PDF', 'JSON draft', 'The checked details produce a printable Form A and a structured JSON draft. The sample does not submit a claim.'],
         ['Read-back', 'Text to speech', 'The voice assistant reads the details aloud so a worker can check the figures without having to read the form.']]
      ]
    }
  };
  // Headline numbers and context, all taken from the resume and the project write-ups.
  var FACTS = {
    'ayudost-ai': { nums: [['10', 'step RAG pipeline'], ['20+', 'users on the live app'], ['20+', 'contributors on the open-source repo']], meta: [['Timeline', '2024 to present'], ['Built', 'full-stack app, Node.js/Express, PostgreSQL, Pinecone, Gemini']] },
    'copd-detection-severity-classification': { nums: [['87.73%', 'COPD screening accuracy'], ['0.93', 'AUC'], ['91.58%', 'severity accuracy, 4 classes'], ['6,898', 'respiratory cycles']], meta: [['Timeline', 'Jan to Nov 2026'], ['Role', 'lead researcher'], ['Project', 'VTU major project']] },
    'shramik-nyay': { nums: [['3', 'languages: Hindi, Kannada, English'], ['2', 'outputs: Form A PDF and JSON draft']], meta: [['Year', '2026'], ['Built for', 'Gnani AI Great Indian AI Internship Challenge']] }
  };
  var slugOf = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function connector(from, to) {
    // A fork turns into a join by reversing the endpoint geometry.
    return `<svg class="bp-traces" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${Array.from({ length: Math.max(from, to) }, (_, i) => {
        const edge = i ? 76 : 24;
        const a = from === 1 ? 50 : edge;
        const b = to === 1 ? 50 : edge;
        return `<path pathLength="1" d="M0 ${a} C55 ${a} 45 ${b} 100 ${b}"/>`;
      }).join('')}
    </svg>`;
  }

  function make(d) {
    if (!document.getElementById('blueprint-styles')) {
      const css = document.createElement('link');
      css.id = 'blueprint-styles';
      css.rel = 'stylesheet';
      css.href = './assets/css/blueprint.css';
      document.head.append(css);
    }
    const fig = document.createElement('figure');
    fig.className = 'rk-diagram blueprint';
    let index = 0;
    const stages = d.stages.map((nodes, i) => {
      const trace = i ? connector(d.stages[i - 1].length, nodes.length) : '';
      return trace + `<div class="bp-stage">${nodes.map(([name, label]) =>
        `<button type="button" class="bp-node" aria-pressed="false" aria-controls="bp-note">
           <small>${String(++index).padStart(2, '0')}</small>
           <b>${esc(name)}</b><span>${esc(label)}</span>
         </button>`).join('')}</div>`;
    }).join('');
    fig.innerHTML = `
      <figcaption><strong>${esc(d.title)}</strong><span>${esc(d.note)}</span></figcaption>
      <div class="bp-map" role="group" aria-label="Explore the system by selecting a component">${stages}</div>
      <div class="bp-paper">
        <div class="bp-controls">
          <b></b>
          <button type="button" aria-label="Previous component">←</button>
          <button type="button" aria-label="Next component">→</button>
        </div>
        <p role="status" aria-atomic="true" id="bp-note"></p>
      </div>`;
    const steps = d.stages.flat();
    const buttons = [...fig.querySelectorAll('.bp-node')];
    const [previous, next] = fig.querySelectorAll('.bp-controls button');
    let selected = 0;
    function choose(i) {
      selected = (i + steps.length) % steps.length;
      buttons.forEach((button, n) => button.setAttribute('aria-pressed', String(n === selected)));
      const [name, , detail] = steps[selected];
      fig.querySelector('.bp-controls b').textContent = `${selected + 1} / ${steps.length} · ${name}`;
      fig.querySelector('#bp-note').textContent = detail;
      const stage = buttons[selected].parentElement;
      const traces = stage.previousElementSibling;
      if (traces && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const paths = traces.querySelectorAll('path');
        const routes = stage.children.length === 1 ? paths : [paths[buttons[selected] === stage.firstElementChild ? 0 : 1]];
        routes.forEach(path => path.animate?.([
          { strokeDasharray: '0.2 1', strokeDashoffset: 0 },
          { strokeDasharray: '0.2 1', strokeDashoffset: -1 }
        ], { duration: 400 }));
      }
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => choose(i)));
    previous.addEventListener('click', () => choose(selected - 1));
    next.addEventListener('click', () => choose(selected + 1));
    fig.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.stopPropagation(); // the enclosing project sheet uses the same keys
      event.preventDefault();
      choose(selected + (event.key === 'ArrowRight' ? 1 : -1));
      if (event.target.classList.contains('bp-node')) buttons[selected].focus();
    });
    choose(0);
    return fig;
  }

  // Demo recordings. To add one: put the file in assets/media/ and list it here, e.g.
  //   'ayudost-ai': { src: 'assets/media/ayudost.mp4', caption: 'Browsing the remedy library' }
  // Nothing is shown (and nothing is requested) for projects without an entry.
  var CLIPS = {
    'shramik-nyay': { src: 'assets/media/shramik-nyay.mp4', poster: 'assets/media/shramik-nyay.webp', caption: 'The built-in sample conversation filling nine answers and drafting a wage claim. Sample details, not a real worker. Silent screen recording.' },
    'ayudost-ai': { src: 'assets/media/ayudost.mp4', poster: 'assets/media/ayudost.webp', caption: 'Looking up a home remedy for headache in the AyuDost web app. Silent screen recording.' }
  };
  // Plays only while on screen in an open sheet; a visitor's own pause is respected.
  function playWhileSeen(v) {
    var held = false, seen = false, auto = false, sheet = v.closest('.active');
    function stop() { if (!v.paused) { auto = true; v.pause(); } }
    v.addEventListener('pause', function () { if (!auto) held = true; auto = false; });
    v.addEventListener('play', function () { held = false; });
    function sync() {
      if (!v.isConnected || !seen || (sheet && !sheet.classList.contains('active'))) stop();
      else if (!RM && !held && v.paused) { var p = v.play(); if (p) p.catch(function () {}); }
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[en.length - 1].isIntersecting; sync(); }, { threshold: 0.4 }).observe(v);
    if (sheet) new MutationObserver(sync).observe(sheet, { attributes: true, attributeFilter: ['class'] });
  }
  function addClip(slug, before) {
    var c = CLIPS[slug]; if (!c || before.parentNode.querySelector('.rk-clip, .claim-demo')) return;
    var f = document.createElement('figure'); f.className = 'rk-clip';
    var v = document.createElement('video'); if (c.poster) v.poster = c.poster; v.width = 1280; v.height = 800; v.src = c.src; v.muted = true; v.loop = true; v.playsInline = true; v.controls = true; v.preload = 'metadata';
    v.setAttribute('aria-label', c.caption);
    var cap = document.createElement('figcaption'); cap.textContent = c.caption;
    f.appendChild(v); f.appendChild(cap); before.parentNode.insertBefore(f, before);
    playWhileSeen(v);
  }

  window.addEventListener('rk:sheet', function (e) {
    var slug = slugOf(e.detail && e.detail.title); if (slug.indexOf('copd') === 0) slug = 'copd-detection-severity-classification';
    var d = D[slug === 'shwasa' ? 'copd-detection-severity-classification' : slug]; if (!d) return;
    var box = document.querySelector('.craft-case-study-sheet .cs-sheet-grid');
    if (!box || box.parentNode.querySelector('.rk-diagram')) return;
    var f = FACTS[slug];
    if (f && !box.parentNode.querySelector('.rk-facts')) {
      var strip = document.createElement('div'); strip.className = 'rk-facts';
      strip.innerHTML = f.nums.map(function (n) { return '<div class="rk-fact"><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></div>'; }).join('') +
        '<div class="rk-facts-meta">' + f.meta.map(function (m) { return '<span><strong>' + esc(m[0]) + ':</strong> ' + esc(m[1]) + '</span>'; }).join('') + '</div>';
      box.parentNode.insertBefore(strip, box);
    }
    var fig = make(d); box.parentNode.insertBefore(fig, box.nextSibling);
    addClip(slug, box);
  });
})();
