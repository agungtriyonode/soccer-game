// TASK: match statistics. Possession counts ticks per team; shots, passes,
// tackles and goals count events. The HUD and the bot tests read these.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  LP.sim.stats = {};
  LP.sim.stats.createStats = function createStats() {
    return { possession: [0, 0], shots: [0, 0], passes: [0, 0],
      tackles: [0, 0], goals: [0, 0] };
  };

  LP.sim.stats.updateStats = function updateStats(world) {
    var b = world.ball;
    if (b.owner) world.stats.possession[b.owner.team]++;
    else if (b.lastTouch === 0 || b.lastTouch === 1) world.stats.possession[b.lastTouch]++;
  };
})();
