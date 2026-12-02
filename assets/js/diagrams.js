/**
 * Case-study diagrams that draw themselves with a pen when you scroll to them.
 * Only stages stated in the project write-ups are drawn, so the diagram cannot claim more than the text does.
 */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // at: [column, row] on a grid of `cols` columns; rows are spaced so a link can run between them.
  var D = {
    'ayudost-ai': {
      title: 'How AyuChat answers (simplified)', cols: 5,
      note: 'The full pipeline has 10 steps; these are the stages named in the write-up.',
      nodes: [['Question', 'from the user', 0, 0.5], ['Pinecone', 'vector search', 1, 0], ['MongoDB', 'keyword search', 1, 1], ['Gemini', 'drafts the answer', 2, 0.5], ['Check', 'hallucination stage', 3, 0.5], ['Answer', 'shown in AyuChat', 4, 0.5]],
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

  window.addEventListener('rk:sheet', function (e) {
    var slug = slugOf(e.detail && e.detail.title); if (slug.indexOf('copd') === 0) slug = 'copd-detection-severity-classification';
    var d = D[slug]; if (!d) return;
    setTimeout(function () {
      var box = document.querySelector('.craft-case-study-sheet .cs-sheet-grid');
      if (!box || box.parentNode.querySelector('.rk-diagram')) return;
      var fig = make(d); box.parentNode.insertBefore(fig, box.nextSibling);
      if (RM || !('IntersectionObserver' in window)) { fig.classList.add('drawn'); return; }
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { fig.classList.add('drawn'); io.disconnect(); } }); }, { threshold: 0.35 });
      io.observe(fig);
    }, 30);
  });
})();
