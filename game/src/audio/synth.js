// TASK: synthesised sound effects. WebAudio only, no audio files: a kick
// thump, the referee whistle, a goal cheer, and a UI click. Silent until
// the first user gesture, and off entirely in shot mode.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var AU = LP.audio.synth = {};
  var ctx = null;
  var enabled = true;

  AU.setEnabled = function setEnabled(v) { enabled = !!v; };

  AU.ensure = function ensure() {
    if (ctx || typeof window === 'undefined') return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  };

  function noiseBuffer(dur) {
    var rng = LP.core.makeRng(12345);
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = rng.next() * 2 - 1;
    return buf;
  }

  function playNoise(dur, freq, gain, when) {
    if (!ctx || !enabled) return;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur);
    var filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = freq; filt.Q.value = 0.8;
    var g = ctx.createGain();
    var t = ctx.currentTime + (when || 0);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filt); filt.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + dur);
  }

  function playTone(freq0, freq1, dur, type, gain, when) {
    if (!ctx || !enabled) return;
    var t = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur);
  }

  // Ball struck: low thump plus a short noise burst.
  AU.kick = function kick(power) {
    playTone(160, 50, 0.12, 'sine', 0.25 + 0.3 * (power || 0.5));
    playNoise(0.06, 900, 0.12);
  };
  // Referee whistle: two blasts for a goal, one short for kick-off.
  AU.whistle = function whistle(long) {
    playTone(2100, 2100, long ? 0.35 : 0.15, 'square', 0.08);
    if (long) playTone(2100, 2100, 0.35, 'square', 0.08, 0.4);
  };
  // Goal cheer: crowd noise swelling for two seconds.
  AU.cheer = function cheer() {
    playNoise(2.0, 800, 0.22);
    playNoise(1.2, 1400, 0.1, 0.15);
  };
  AU.click = function click() { playTone(600, 500, 0.06, 'sine', 0.1); };
})();
