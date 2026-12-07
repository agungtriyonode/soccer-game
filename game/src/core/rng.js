// TASK: seeded random streams. The sim never touches the wall-clock random
// source; every stream is a mulberry32 derived from the match seed, so a
// seed replays exactly.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  function makeRng(seed) {
    var a = seed >>> 0;
    return {
      next: function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
      range: function (lo, hi) { return lo + (hi - lo) * this.next(); },
      int: function (n) { return Math.floor(this.next() * n); },
      sign: function () { return this.next() < 0.5 ? -1 : 1; },
      chance: function (p) { return this.next() < p; }
    };
  }

  // Five independent streams, one per concern, so fx noise never shifts ai rolls.
  LP.core.makeStreams = function makeStreams(seed) {
    return {
      ai: makeRng((seed ^ 0xA11CE) >>> 0),
      duel: makeRng((seed ^ 0xD0E1) >>> 0),
      keeper: makeRng((seed ^ 0x6EE9) >>> 0),
      fx: makeRng((seed ^ 0xF17) >>> 0),
      crowd: makeRng((seed ^ 0xC20D) >>> 0)
    };
  };
  LP.core.makeRng = makeRng;
})();
