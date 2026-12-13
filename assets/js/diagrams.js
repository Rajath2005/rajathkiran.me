/**
 * Case-study diagrams that draw themselves with a pen when you scroll to them.
 * Only stages stated in the project write-ups are drawn, so the diagram cannot claim more than the text does.
 */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // at: [column, row] on a grid of `cols` columns; rows are spaced so a link can run between them.
  var D = {
    'ayudost-ai': {
      title: 'How AyurChat answers (simplified)', cols: 5,
      note: 'The full pipeline has 10 steps; these are the stages named in the write-up.',
      nodes: [['Question', 'from the user', 0, 0.5], ['Pinecone', 'vector search', 1, 0], ['MongoDB', 'keyword search', 1, 1], ['Gemini', 'drafts the answer', 2, 0.5], ['Check', 'hallucination stage', 3, 0.5], ['Answer', 'shown in AyurChat', 4, 0.5]],
      links: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]]
    },
    'copd-detection-severity-classification': {
      title: 'From a breath sound to a result', cols: 3,
      note: 'ICBHI 2017: 920 recordings, 6,898 cycles. The first model screens for COPD, the second grades severity.',
      nodes: [['Recording', '16 kHz resample', 0, 0], ['Cycles', 'segmented', 1, 0], ['Log-Mel', '128 bands', 2, 0], ['EfficientNetB0', 'BiLSTM-Attention, 87.73%', 0, 1], ['ResNet-18', '4 classes, 91.58%', 1, 1], ['React app', 'inference', 2, 1]],
      links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]
    },
    'shramik-nyay': {
      title: 'From a spoken claim to a checked form', cols: 5,
      note: 'Wage calculations are deterministic and unit-tested.',
      nodes: [['Voice', 'Hindi, Kannada, English', 0, 0.5], ['WebSocket', 'streams PCM audio', 1, 0.5], ['Speech to text', '', 2, 0.5], ['Rules module', 'deterministic wage maths', 3, 0.5], ['Form A PDF', 'and JSON draft', 4, 0], ['Read-back', 'text to speech', 4, 1]],
      links: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]]
    }
  };
  // Headline numbers and context, all taken from the resume and the project write-ups.
  var FACTS = {
    'ayudost-ai': { nums: [['10', 'step RAG pipeline'], ['20+', 'users on the live app'], ['20+', 'contributors on the open-source repo']], meta: [['Timeline', '2024 to present'], ['Built', 'full-stack app, Node.js/Express, PostgreSQL, Pinecone, Gemini']] },
    'copd-detection-severity-classification': { nums: [['87.73%', 'COPD screening accuracy'], ['0.93', 'AUC'], ['91.58%', 'severity accuracy, 4 classes'], ['6,898', 'respiratory cycles']], meta: [['Timeline', 'Jan to Nov 2026'], ['Role', 'lead researcher'], ['Project', 'VTU major project']] },
    'shramik-nyay': { nums: [['3', 'languages: Hindi, Kannada, English'], ['2', 'outputs: Form A PDF and JSON draft']], meta: [['Year', '2026'], ['Built for', 'Gnani AI Great Indian AI Internship Challenge']] }
  };
  var slugOf = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var NS = 'http://www.w3.org/2000/svg';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function layout(d) {
    var W = 720, gx = 26, gy = 30, bh = 54, bw = (W - (d.cols - 1) * gx) / d.cols, pos = [], maxR = 0;
    d.nodes.forEach(function (n) { pos.push({ x: n[2] * (bw + gx), y: n[3] * (bh + gy), w: bw, h: bh, r: n[3] }); if (n[3] > maxR) maxR = n[3]; });
    return { pos: pos, W: W, H: maxR * (bh + gy) + bh, gy: gy };
  }
  function path(a, b, L) {
    var x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2;
    if (b.x > a.x) { if (Math.abs(y1 - y2) < 1) return 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2; var dx = (x2 - x1) / 2; return 'M' + x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2; }
    var mid = a.y + a.h + L.gy / 2; // wrap to the next row, like a line of text
    return 'M' + x1 + ' ' + y1 + ' H' + (x1 + 12) + ' V' + mid + ' H' + (x2 - 12) + ' V' + y2 + ' H' + x2;
  }

  function make(d) {
    var L = layout(d), pad = 6;
    var fig = document.createElement('figure');
    fig.className = 'rk-diagram';
    var parts = '<svg viewBox="' + (-pad) + ' ' + (-pad) + ' ' + (L.W + pad * 2) + ' ' + (L.H + pad * 2) + '" role="img" aria-label="' + esc(d.title + ': ' + d.nodes.map(function (n) { return n[0]; }).join(', then ')) + '">';
    d.links.forEach(function (l, i) { parts += '<path class="rk-d-line" pathLength="1" style="--i:' + i + '" d="' + path(L.pos[l[0]], L.pos[l[1]], L) + '"/>'; });
    d.nodes.forEach(function (n, i) {
      var p = L.pos[i];
      parts += '<g class="rk-d-node" style="--i:' + i + '"><rect pathLength="1" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="10"/>' +
        '<text x="' + (p.x + p.w / 2) + '" y="' + (p.y + (n[1] ? 24 : 34)) + '" class="rk-d-t">' + esc(n[0]) + '</text>' +
        (n[1] ? '<text x="' + (p.x + p.w / 2) + '" y="' + (p.y + 43) + '" class="rk-d-s">' + esc(n[1]) + '</text>' : '') + '</g>';
    });
    parts += '</svg>';
    fig.innerHTML = '<figcaption><strong>' + esc(d.title) + '</strong><span>' + esc(d.note) + '</span></figcaption>' + parts;
    return fig;
  }

  // After the pen has drawn the diagram, small packets travel along the links in order, so the flow reads as a process.
  function addPackets(fig, count) {
    if (RM || fig.querySelector('.rk-packet')) return;
    var svg = fig.querySelector('svg'), paths = [].slice.call(svg.querySelectorAll('.rk-d-line')), slot = 0.75, total = (paths.length * slot).toFixed(2);
    paths.forEach(function (pth, i) {
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '5'); c.setAttribute('class', 'rk-packet'); c.setAttribute('opacity', '0');
      var s0 = (i * slot / total).toFixed(3), s1 = (((i + 0.85) * slot) / total).toFixed(3);
      c.innerHTML = '<animateMotion dur="' + total + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;' + s0 + ';' + s1 + ';1" path="' + pth.getAttribute('d') + '"/>' +
        '<animate attributeName="opacity" dur="' + total + 's" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;' + s0 + ';' + s0 + ';' + s1 + ';' + s1 + ';1"/>';
      svg.appendChild(c);
    });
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
    var d = D[slug]; if (!d) return;
    setTimeout(function () {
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
      if (RM || !('IntersectionObserver' in window)) { fig.classList.add('drawn'); return; }
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { fig.classList.add('drawn'); io.disconnect(); setTimeout(function () { addPackets(fig); }, (d.nodes.length * 320) + 900); } }); }, { threshold: 0.35 });
      io.observe(fig);
    }, 30);
  });
})();
