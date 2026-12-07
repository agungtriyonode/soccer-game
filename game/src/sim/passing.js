// TASK: passing. The passer picks a target inside a +-35 deg cone of the
// move (or facing) direction, preferring forward, open receivers; the ball
// flies with a small spread that grows under pressure. A completed pass
// feeds the chain and can trigger a third-man run.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var P = LP.sim.passing = {};

  P.pressuredBy = function pressuredBy(world, p) {
    var n = 0;
    for (var i = 0; i < world.players.length; i++) {
      var q = world.players[i];
      if (q.team !== p.team && M.dist(q.x, q.y, p.x, p.y) < T.pressRange) n++;
    }
    return n;
  };

  // Best receiver inside the cone. Falls back to the nearest teammate ahead,
  // then the nearest teammate at all.
  P.chooseTarget = function chooseTarget(world, passer, dirX, dirY) {
    var mates = [];
    for (var i = 0; i < world.players.length; i++) {
      var q = world.players[i];
      if (q.team === passer.team && q !== passer) mates.push(q);
    }
    var dirA = Math.atan2(dirY, dirX);
    var best = null, bestScore = -1e9;
    for (var j = 0; j < mates.length; j++) {
      var m = mates[j];
      var d = M.dist(passer.x, passer.y, m.x, m.y);
      var a = M.angleTo(passer.x, passer.y, m.x, m.y);
      var diff = Math.abs(M.angleDiff(a, dirA));
      if (diff > M.rad(T.passConeDeg) || d > T.passMaxDist) continue;
      var openness = 1e9;
      for (var k = 0; k < world.players.length; k++) {
        var o = world.players[k];
        if (o.team !== passer.team) openness = Math.min(openness, M.dist(o.x, o.y, m.x, m.y));
      }
      var forward = (m.x - passer.x) * LP.sim.pitch.attackDir(passer.team);
      var score = (1 - diff / M.rad(T.passConeDeg)) * 2 + forward / 200 + Math.min(openness, 200) / 100 - d / 400;
      if (m.id === world.thirdMan.runnerId) score += 1.5;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    if (best) return best;
    var ahead = null, aheadD = 1e9;
    for (var m2 = 0; m2 < mates.length; m2++) {
      var q2 = mates[m2];
      var dx = (q2.x - passer.x) * LP.sim.pitch.attackDir(passer.team);
      if (dx <= 0) continue;
      var d2 = M.dist(passer.x, passer.y, q2.x, q2.y);
      if (d2 < aheadD) { aheadD = d2; ahead = q2; }
    }
    if (ahead) return ahead;
    var near = null, nearD = 1e9;
    for (var m3 = 0; m3 < mates.length; m3++) {
      var d3 = M.dist(passer.x, passer.y, mates[m3].x, mates[m3].y);
      if (d3 < nearD) { nearD = d3; near = mates[m3]; }
    }
    return near;
  };

  P.executePass = function executePass(world, passer, target) {
    if (!target) return false;
    var b = world.ball;
    var lead = 0.25;
    var tx = target.x + target.vx * lead;
    var ty = target.y + target.vy * lead;
    var d = M.dist(passer.x, passer.y, tx, ty);
    var v0 = Math.min(T.passBase + T.passPerDist * d, T.passMax);
    var spread = M.rad(T.passSpreadDeg + (P.pressuredBy(world, passer) >= 2 ? T.pressSpreadDeg : 0));
    var a = M.angleTo(passer.x, passer.y, tx, ty) + world.rng.duel.range(-spread, spread);
    var fromX = passer.x, fromY = passer.y;
    LP.sim.ball.kickBall(world, Math.cos(a) * v0, Math.sin(a) * v0, 0, passer);
    b.intended = target.id;
    b.passerId = passer.id;
    b.lastTouch = passer.team;
    world.stats.passes[passer.team]++;
    world.passFrom = { x: fromX, y: fromY, tick: world.tick };
    world.passTo = { x: tx, y: ty, tick: world.tick };
    return true;
  };

  // Human pass: direction is the move stick, else the facing direction.
  P.humanPass = function humanPass(world, passer, move) {
    var dx = move.x, dy = move.y;
    if (dx === 0 && dy === 0) { dx = Math.cos(passer.dir); dy = Math.sin(passer.dir); }
    var target = P.chooseTarget(world, passer, dx, dy);
    P.executePass(world, passer, target);
  };

  // AI pass: toward the most open forward teammate (third-man runner first).
  P.aiPass = function aiPass(world, passer) {
    var dx = LP.sim.pitch.attackDir(passer.team), dy = 0;
    var target = P.chooseTarget(world, passer, dx, dy);
    return P.executePass(world, passer, target);
  };
})();
