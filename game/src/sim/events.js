// TASK: the event feed. A capped list of short match events (goals, saves,
// chain milestones) that the HUD shows and the log keeps for debugging.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  LP.sim.events = {};
  LP.sim.events.log = function log(world, type, text) {
    world.events.push({ tick: world.tick, type: type, text: text });
    if (world.events.length > 8) world.events.shift();
  };
})();
