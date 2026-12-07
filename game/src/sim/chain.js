// TASK: the pass chain, half of the signature mechanic. Each completed pass
// between teammates raises the chain (max 5); it decays after 4 s without a
// pass and resets on any turnover. Every level adds +1 deg shot accuracy
// and +4% shot power, shown in the HUD as CHAIN xN.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var C = LP.sim.chain = {};

  C.createChain = function createChain() {
    return { level: 0, timer: 0, trail: [] };
  };

  C.registerPass = function registerPass(world, passer, receiver) {
    var c = world.chain;
    c.level = Math.min(T.chainMax, c.level + 1);
    c.timer = T.chainWindowTicks;
    c.trail.push({ x1: passer.x, y1: passer.y, x2: receiver.x, y2: receiver.y, tick: world.tick });
    if (c.trail.length > 3) c.trail.shift();
    if (c.level >= 3) LP.sim.events.log(world, 'chain', 'CHAIN x' + c.level);
  };

  C.resetChain = function resetChain(world, reason) {
    world.chain.level = 0;
    world.chain.timer = 0;
  };

  C.tickChain = function tickChain(world) {
    var c = world.chain;
    if (c.level > 0) {
      c.timer--;
      if (c.timer <= 0) C.resetChain(world, 'timeout');
    }
  };

  C.chainBonus = function chainBonus(world) {
    var lv = world.chain.level;
    return { accDeg: lv * T.chainAccDeg, powerMul: 1 + lv * T.chainPowerPct };
  };
})();
