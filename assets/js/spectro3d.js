/**
 * COPD case study: a 3D view of the kind of input the screening model reads, a 128-band log-Mel spectrogram of breathing.
 * The surface is GENERATED in the browser (breath envelope + a wheeze band + sparse crackles) and is labelled as an illustration.
 * It is not patient data. Three.js (self-hosted) loads only when the viewer scrolls into view; phones, reduced motion
 * and browsers without WebGL get a flat 2D rendering of the same surface instead.
 */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COARSE = window.matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  var COLS = 128, ROWS = 64; // time x frequency bands (the model uses 128 mel bands)

  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function surface() {
    var r = rng(2017), h = new Float32Array(COLS * ROWS), crackles = [];
    for (var k = 0; k < 26; k++) crackles.push([r(), 0.15 + r() * 0.7, 0.35 + r() * 0.65]);
    for (var i = 0; i < COLS; i++) {
      var t = i / (COLS - 1), cyc = t * 3, ph = cyc - Math.floor(cyc);
      var env = Math.pow(Math.sin(Math.PI * Math.min(1, ph * 1.15)), 2) * (ph < 0.87 ? 1 : 0.1); // breath in and out, a short pause between
      var exhale = ph > 0.45 && ph < 0.85 ? 1 : 0;
      for (var j = 0; j < ROWS; j++) {
        var f = j / (ROWS - 1);
        var v = env * Math.exp(-3.1 * f) * (0.8 + 0.2 * Math.sin(f * 40 + t * 9));
        v += exhale * env * 0.55 * Math.exp(-Math.pow((f - 0.32) / 0.025, 2)); // wheeze: a narrow band that appears on the way out
        crackles.forEach(function (c) { var dt = (t - c[0]) / 0.006, df = (f - c[1]) / 0.03; v += c[2] * 0.7 * Math.exp(-(dt * dt + df * df)); });
        h[i * ROWS + j] = Math.max(0, v);
      }
    }
    return h;
  }
  function ramp(v) { // indigo -> purple -> warm gold
    var a = [[24, 22, 56], [108, 92, 231], [255, 212, 94]], x = Math.min(1, v * 1.15), s = x < 0.5 ? 0 : 1, u = x < 0.5 ? x * 2 : (x - 0.5) * 2;
    return [0, 1, 2].map(function (k) { return (a[s][k] + (a[s + 1][k] - a[s][k]) * u) / 255; });
  }

  function flat(canvas, h) {
    var ctx = canvas.getContext('2d'), w = canvas.width, hh = canvas.height, img = ctx.createImageData(w, hh);
    for (var y = 0; y < hh; y++) for (var x = 0; x < w; x++) {
      var i = Math.min(COLS - 1, Math.floor(x / w * COLS)), j = Math.min(ROWS - 1, Math.floor((1 - y / hh) * ROWS)), c = ramp(h[i * ROWS + j]), o = (y * w + x) * 4;
      img.data[o] = c[0] * 255; img.data[o + 1] = c[1] * 255; img.data[o + 2] = c[2] * 255; img.data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function make() {
    var fig = document.createElement('figure');
    fig.className = 'rk-spectro';
    fig.innerHTML = '<figcaption><strong>What the screening model reads</strong><span>An illustration generated in your browser: three breaths as a 128-band log-Mel spectrogram, with a wheeze band and short crackles. It is not patient data.</span></figcaption>' +
      '<div class="rk-spectro-stage"><canvas role="img" aria-label="Three-dimensional illustration of a breathing spectrogram: time runs left to right, frequency front to back, and height is energy. Peaks mark each breath, a narrow ridge marks a wheeze, and small spikes mark crackles."></canvas>' +
      '<div class="rk-spectro-axes" aria-hidden="true"><span>time</span><span>frequency</span></div></div>' +
      '<div class="rk-spectro-bar"><button type="button" class="rk-spectro-btn" aria-pressed="false">Pause</button><span class="rk-spectro-hint">Drag to turn it</span></div>';
    return fig;
  }

  function start(fig) {
    var canvas = fig.querySelector('canvas'), stage = fig.querySelector('.rk-spectro-stage'), btn = fig.querySelector('.rk-spectro-btn'), hint = fig.querySelector('.rk-spectro-hint');
    var h = surface();
    function fallback() {
      canvas.width = 480; canvas.height = 220; flat(canvas, h); btn.hidden = true; hint.textContent = 'Time runs left to right, frequency bottom to top'; stage.classList.add('is-flat');
    }
    if (RM || COARSE) { fallback(); return; }
    var gl = document.createElement('canvas'); if (!(gl.getContext('webgl2') || gl.getContext('webgl'))) { fallback(); return; }
    import('../vendor/three.module.js').then(function (THREE) {
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 2, 0.1, 50);
      var geo = new THREE.PlaneGeometry(6, 3, COLS - 1, ROWS - 1); geo.rotateX(-Math.PI / 2);
      var pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
      for (var i = 0; i < COLS; i++) for (var j = 0; j < ROWS; j++) {
        var idx = j * COLS + i, v = h[i * ROWS + (ROWS - 1 - j)], c = ramp(v);
        pos.setY(idx, v * 1.7); col[idx * 3] = c[0]; col[idx * 3 + 1] = c[1]; col[idx * 3 + 2] = c[2];
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.05, flatShading: true }));
      var wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.07 }));
      var group = new THREE.Group(); group.add(mesh, wire); scene.add(group);
      var head = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.6, 3.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 })); head.position.y = 1.1; group.add(head);
      scene.add(new THREE.AmbientLight(0xffffff, 0.75)); var dl = new THREE.DirectionalLight(0xffffff, 0.9); dl.position.set(3, 6, 4); scene.add(dl);

      var rotY = -0.55, tilt = 0.5, drag = null, paused = false, visible = true, last = performance.now(), tPlay = 0;
      function size() { var w = stage.clientWidth, hh = Math.max(220, Math.round(w * 0.46)); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, hh, false); canvas.style.width = w + 'px'; canvas.style.height = hh + 'px'; camera.aspect = w / hh; camera.updateProjectionMatrix(); }
      size(); window.addEventListener('resize', size);
      canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, r: rotY, t: tilt }; canvas.setPointerCapture(e.pointerId); stage.classList.add('is-drag'); });
      canvas.addEventListener('pointermove', function (e) { if (!drag) return; rotY = drag.r + (e.clientX - drag.x) * 0.008; tilt = Math.max(0.15, Math.min(1.1, drag.t + (e.clientY - drag.y) * 0.005)); });
      var up = function () { drag = null; stage.classList.remove('is-drag'); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      btn.addEventListener('click', function () { paused = !paused; btn.textContent = paused ? 'Play' : 'Pause'; btn.setAttribute('aria-pressed', String(paused)); });
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.1 }).observe(stage);

      (function loop(now) {
        requestAnimationFrame(loop);
        if (!visible || document.hidden || !fig.isConnected) return;
        var dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!paused) { if (!drag) rotY += dt * 0.12; tPlay = (tPlay + dt * 0.16) % 1; }
        head.position.x = (tPlay - 0.5) * 6;
        group.rotation.y = rotY; camera.position.set(0, 3.2 * Math.sin(tilt) + 1, 6.3 * Math.cos(tilt * 0.4)); camera.lookAt(0, 0.5, 0);
        renderer.render(scene, camera);
      })(performance.now());
    }).catch(fallback);
  }

  window.addEventListener('rk:sheet', function (e) {
    var t = String((e.detail && e.detail.title) || '').toLowerCase(); if (t.indexOf('copd') !== 0) return;
    setTimeout(function () {
      var host = document.querySelector('.craft-case-study-sheet'); if (!host || host.querySelector('.rk-spectro')) return;
      var anchor = host.querySelector('.rk-diagram') || host.querySelector('.cs-sheet-grid'); if (!anchor) return;
      var fig = make(); anchor.parentNode.insertBefore(fig, anchor.nextSibling);
      if (!('IntersectionObserver' in window)) { start(fig); return; }
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); start(fig); } }, { rootMargin: '120px' });
      io.observe(fig);
    }, 90);
  });
})();
