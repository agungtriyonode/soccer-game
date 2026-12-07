// TASK: fixed-timestep loop. Sim always advances in 1/60 s steps; rendering
// interpolates nothing (arcade speeds make per-tick draws smooth enough).
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  LP.core.createLoop = function createLoop(stepFn, drawFn) {
    var acc = 0;
    var last = 0;
    var running = true;
    var STEP = 1000 / 60;
    function frame(now) {
      if (!running) return;
      if (!last) last = now;
      var dt = now - last;
      last = now;
      if (dt > 250) dt = 250;
      acc += dt;
      var n = 0;
      while (acc >= STEP && n < 5) { stepFn(); acc -= STEP; n++; }
      if (n === 5) acc = 0;
      drawFn();
      requestAnimationFrame(frame);
    }
    return {
      start: function () { requestAnimationFrame(frame); },
      stop: function () { running = false; }
    };
  };
})();
