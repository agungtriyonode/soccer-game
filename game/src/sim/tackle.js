// TASK: tackling. A defender inside 26 px of the carrier may try, once per
// 0.8 s: 45% base, +15% when the carrier is pressed by two. Success pops the
// ball loose and staggers the carrier; failure stumbles the tackler.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;

  LP.sim.tackle = {};
  LP.sim.tackle.tryTackle = function tryTackle(world, defender) {
    var b = world.ball;
    var carrier = b.owner;
    if (!carrier || carrier.team === defender.team) return false;
    if (defender.tackleCd > 0) return false;
    if (M.dist(defender.x, defender.y, carrier.x, carrier.y) > T.tackleRange) return false;
    defender.tackleCd = T.tackleCooldown;
    defender.stamina = Math.max(0, defender.stamina - T.staminaTackleCost);
    var pressed = LP.sim.passing.pressuredBy(world, carrier);
    var chance = T.tackleBase + (pressed >= 2 ? T.tackleDoubleBonus : 0);
    if (!world.rng.duel.chance(chance)) {
      defender.staggerT = 6;
      return false;
    }
    // Success: ball pops loose away from the tackler, carrier staggered.
    var a = M.angleTo(defender.x, defender.y, carrier.x, carrier.y) + world.rng.duel.range(-0.5, 0.5);
    LP.sim.ball.kickBall(world, Math.cos(a) * 130, Math.sin(a) * 130, 0, defender);
    b.lastTouch = defender.team;
    carrier.staggerT = T.tackleStaggerTicks;
    world.stats.tackles[defender.team]++;
    LP.sim.chain.resetChain(world, 'tackle');
    LP.sim.thirdman.clearThirdMan(world);
    LP.sim.events.log(world, 'tackle', LP.core.TEAMS[defender.team].short + ' wins it back');
    return true;
  };
})();
