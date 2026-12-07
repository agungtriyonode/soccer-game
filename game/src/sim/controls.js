// TASK: human controls. Reads the keyboard once per tick into an intent for
// the controlled player; handles pass / shoot-charge / press / switch /
// restart edges. Bot policies (ai, greedy) live here too for the test harness.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var C = LP.sim.controls = {};

  // The human's intent this tick. Shoot charging is tracked on the world.
  C.humanIntent = function humanIntent(world, input) {
    var p = world.controlled;
    var move = LP.core.readMove(input);
    var K = LP.core.KEYMAP;
    var attacking = world.ball.owner && world.ball.owner.team === 0;
    var intent = { mx: move.x, my: move.y,
      sprint: input.isDown(K.sprint),
      press: false };
    if (!attacking && input.isDown(K.shoot)) intent.press = true;
    // Pass on J edge (only with the ball).
    if (input.consumePressed(K.pass) && world.ball.owner === p) {
      LP.sim.passing.humanPass(world, p, move);
    }
    // Shoot: hold K to charge, release to shoot (only with the ball).
    if (attacking && world.ball.owner === p) {
      if (input.consumePressed(K.shoot)) p.chargeT = 0;
      if (p.chargeT >= 0 && input.isDown(K.shoot)) p.chargeT = Math.min(p.chargeT + 1 / 60, T.shotChargeMax);
      if (p.chargeT >= 0 && !input.isDown(K.shoot)) {
        LP.sim.shooting.releaseShot(world, p, p.chargeT, move.y);
        p.chargeT = -1;
      }
    } else if (p.chargeT >= 0) p.chargeT = -1;
    // Switch player on Space edge (nearest outfield teammate to the ball).
    if (input.consumePressed(K.switchPlayer)) C.switchPlayer(world);
    // Instant restart.
    if (input.consumePressed(K.restart)) LP.sim.match.restartMatch(world);
    return intent;
  };

  C.switchPlayer = function switchPlayer(world) {
    var b = world.ball;
    var best = null, bestD = 1e9;
    for (var i = 0; i < world.players.length; i++) {
      var p = world.players[i];
      if (p.team !== 0 || p.role === 'GK') continue;
      var d = M.dist(p.x, p.y, b.x, b.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    if (best) world.controlled = best;
  };

  // Greedy bot policy for the harness: a simple but competent player.
  // Dribble at goal with a sidestep, pass when pressed, shoot in range.
  C.greedyIntent = function greedyIntent(world, p) {
    var gx = LP.sim.pitch.attackX(p.team);
    var gy = LP.sim.pitch.goalCenterY;
    var d = M.dist(p.x, p.y, gx, gy);
    var intent = { mx: 0, my: 0, sprint: false, press: false };
    if (world.ball.owner === p) {
      if (LP.sim.shooting.canShootFrom(p.x, p.y, p.team)) {
        LP.sim.shooting.aiShoot(world, p, 0.5 + d / 800);
        intent.mx = 0; intent.my = 0;
      } else if (LP.sim.passing.pressuredBy(world, p) >= 1 && p.possT > 24) {
        LP.sim.passing.aiPass(world, p);
      } else {
        var a = M.angleTo(p.x, p.y, gx, gy);
        var nearest = null, nd = 1e9;
        for (var j = 0; j < world.players.length; j++) {
          var o = world.players[j];
          if (o.team === p.team) continue;
          var dd = M.dist(p.x, p.y, o.x, o.y);
          if (dd < nd) { nd = dd; nearest = o; }
        }
        if (nearest && nd < 45) {
          var side = M.angleDiff(M.angleTo(p.x, p.y, nearest.x, nearest.y), a) > 0 ? -1 : 1;
          a += side * 0.7;
        }
        intent.mx = Math.cos(a); intent.my = Math.sin(a);
        intent.sprint = nd > 60;
      }
    } else {
      var a2 = M.angleTo(p.x, p.y, p.homeX, p.homeY);
      var d2 = M.dist(p.x, p.y, p.homeX, p.homeY);
      if (d2 > 20) { intent.mx = Math.cos(a2); intent.my = Math.sin(a2); }
    }
    return intent;
  };
})();
