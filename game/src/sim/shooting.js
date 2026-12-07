// TASK: shooting. Hold K to charge (0-0.8 s); release to shoot. Power and
// accuracy scale with the pass chain; a charge of 0.5 s or more lofts the ball.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var S = LP.sim.shooting = {};

  S.releaseShot = function releaseShot(world, shooter, chargeT, aimY) {
    var p = M.clamp(chargeT / T.shotChargeMax, 0, 1);
    S.shootWithPower(world, shooter, p, aimY || 0);
  };

  // Worth shooting from here? Close to goal AND roughly in front of it —
  // a shot from the touchline by the goal line has almost no mouth to aim at.
  S.canShootFrom = function canShootFrom(x, y, team) {
    var gx = LP.sim.pitch.attackX(team);
    var d = M.dist(x, y, gx, LP.sim.pitch.goalCenterY);
    return d < T.aiShootDist && Math.abs(y - LP.sim.pitch.goalCenterY) < 160;
  };

  S.shootWithPower = function shootWithPower(world, shooter, p, aimY) {
    var bonus = LP.sim.chain.chainBonus(world);
    var v0 = Math.min(T.shotBase + T.shotPerCharge * p, T.shotMax) * bonus.powerMul;
    var spreadDeg = Math.max(T.shotSpreadBaseDeg - bonus.accDeg, T.shotSpreadMinDeg);
    if (shooter.stamina < T.staminaLow) spreadDeg += T.staminaLowSpreadDeg;
    var gx = LP.sim.pitch.attackX(shooter.team);
    var gy = LP.sim.pitch.goalCenterY + M.clamp(aimY, -1, 1) * 40;
    var a = M.angleTo(shooter.x, shooter.y, gx, gy) + M.rad(world.rng.duel.range(-spreadDeg, spreadDeg));
    var vz = 0;
    if (p >= T.shotLoftAt / T.shotChargeMax) vz = T.shotLoftVzBase + T.shotLoftVzPer * p;
    var fromX = shooter.x, fromY = shooter.y;
    LP.sim.ball.kickBall(world, Math.cos(a) * v0, Math.sin(a) * v0, vz, shooter);
    world.ball.lastTouch = shooter.team;
    world.stats.shots[shooter.team]++;
    world.shotFrom = { x: fromX, y: fromY, tick: world.tick, vz: vz };
    LP.sim.events.log(world, 'shot', LP.core.TEAMS[shooter.team].short + ' shoots');
  };

  // AI shot: power from distance, aim at the goal centre with a small error.
  S.aiShoot = function aiShoot(world, shooter, p) {
    var aim = world.rng.ai.range(-0.4, 0.4);
    S.shootWithPower(world, shooter, p, aim);
  };
})();
