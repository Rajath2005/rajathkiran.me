/**
 * Small synthesised sounds (Web Audio, no files). Off by default; the choice is remembered.
 * Events: page turns, secrets found, night-sky stars, things landing on the desk, terminal keys.
 */
(function () {
  var KEY = 'rk_sound', on = false, ctx = null, master = null;
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) { on = false; }
  var NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // major pentatonic steps from A4

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.16; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function tone(freq, dur, type, vol, when) {
    var t = ctx.currentTime + (when || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.6, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, f0, f1, vol) {
    var n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.setValueAtTime(f0, ctx.currentTime); bp.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur);
    var g = ctx.createGain(); g.gain.value = vol || 0.5; src.connect(bp); bp.connect(g); g.connect(master); src.start();
  }
  var SND = {
    flip: function () { noise(0.28, 900, 3200, 0.7); },
    secret: function () { tone(440 * Math.pow(2, 7 / 12), 0.22, 'triangle', 0.5); tone(440 * Math.pow(2, 12 / 12), 0.4, 'triangle', 0.5, 0.11); },
    star: function (i) { tone(440 * Math.pow(2, NOTES[(i || 0) % NOTES.length] / 12), 0.7, 'sine', 0.5); },
    thud: function (v) { tone(95, 0.16, 'sine', Math.min(0.9, 0.25 + (v || 0) / 30)); noise(0.06, 500, 200, 0.2); },
    key: function () { noise(0.03, 2400, 1800, 0.25); },
    on: function () { tone(523, 0.12, 'triangle', 0.4); tone(784, 0.18, 'triangle', 0.4, 0.09); }
  };
  function play(name, a) { if (!on || !ensure()) return; try { SND[name](a); } catch (e) { /* ignore */ } }

  function set(v) {
    on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
    if (on && ensure()) SND.on();
    document.querySelectorAll('[data-rk-sound]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); var l = b.querySelector('.rk-sound-state'); if (l) l.textContent = on ? 'On' : 'Off'; });
    return on;
  }
  function sync() {
    document.querySelectorAll('[data-rk-sound]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); var l = b.querySelector('.rk-sound-state'); if (l) l.textContent = on ? 'On' : 'Off'; });
  }
  sync(); document.addEventListener('DOMContentLoaded', sync);
  window.RK_SOUND = { set: set, toggle: function () { return set(!on); }, get: function () { return on; }, play: play };

  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-nav-link]')) play('flip'); }, true);
  window.addEventListener('rk:secret', function () { play('secret'); });
  window.addEventListener('rk:star', function (e) { play('star', e.detail); });
  window.addEventListener('rk:thud', function (e) { play('thud', e.detail); });
  document.addEventListener('keydown', function (e) { if (e.target && e.target.id === 'rk-term-in' && e.key.length === 1) play('key'); });
})();
