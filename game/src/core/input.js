// TASK: keyboard and mouse state with per-tick edge detection.
// Input is polled once per tick into a snapshot; edges are consumed by sim.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  var down = {};
  var pressed = {};
  var clicks = [];
  var attached = false;

  function onKeyDown(e) {
    if (e.repeat) return;
    down[e.code] = true;
    pressed[e.code] = true;
    if (e.code === 'Space' || e.code.indexOf('Arrow') === 0) e.preventDefault();
  }
  function onKeyUp(e) { down[e.code] = false; }
  function onBlur() {
    for (var k in down) down[k] = false;
  }

  LP.core.input = {
    attach: function attach(canvas) {
      if (attached || typeof document === 'undefined') return;
      attached = true;
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', onBlur);
      canvas.addEventListener('mousedown', function (e) {
        var r = canvas.getBoundingClientRect();
        clicks.push({
          x: (e.clientX - r.left) * (canvas.width / r.width),
          y: (e.clientY - r.top) * (canvas.height / r.height)
        });
      });
    },
    isDown: function isDown(code) { return !!down[code]; },
    wasPressed: function wasPressed(code) { return !!pressed[code]; },
    consumePressed: function consumePressed(code) {
      var v = !!pressed[code];
      pressed[code] = false;
      return v;
    },
    takeClicks: function takeClicks() {
      var c = clicks;
      clicks = [];
      return c;
    },
    endTick: function endTick() { pressed = {}; },
    // Test-only: drive input without a keyboard (bot harness, shot scripts).
    inject: function inject(code, isDownNow) {
      down[code] = !!isDownNow;
      if (isDownNow) pressed[code] = true;
    },
    clear: function clear() { down = {}; pressed = {}; clicks = []; }
  };
})();
