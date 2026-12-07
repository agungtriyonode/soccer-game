// TASK: team AI. Carriers dribble, pass under pressure, shoot in range;
// off-ball players hold a breathing formation, press in pairs, and mark.
// The third-man runner is always a preferred pass target.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var AI = LP.sim.ai = {};

  function moveToward(p, x, y, sprint) {
    var a = M.angleTo(p.x, p.y, x, y);
    var d = M.dist(p.x, p.y, x, y);
    if (d < 6) return { mx: 0, my: 0, sprint: false, press: false };
    return { mx: Math.cos(a), my: Math.sin(a), sprint: !!sprint, press: false };
  }

  // Carrier brain: shoot, pass, or dribble up the pitch. A carrier holds
  // the ball briefly under pressure (dribbling away first) instead of
  // passing instantly, or the game degenerates into pass ping-pong.
  AI.carrierIntent = function carrierIntent(world, p) {
    var b = world.ball;
    var gx = LP.sim.pitch.attackX(p.team);
    var gy = LP.sim.pitch.goalCenterY;
    var dGoal = M.dist(p.x, p.y, gx, gy);
    var pressed = LP.sim.passing.pressuredBy(world, p);
    if (LP.sim.shooting.canShootFrom(p.x, p.y, p.team)) {
      var aGoal = Math.abs(M.angleDiff(M.angleTo(p.x, p.y, gx, gy), p.dir));
      if (aGoal < 1.1) {
        LP.sim.shooting.aiShoot(world, p, 0.5 + dGoal / 600);
        return { mx: 0, my: 0, sprint: false, press: false };
      }
    }
    // Nearest opponent, for the sidestep.
    var nearest = null, nd = 1e9;
    for (var n = 0; n < world.players.length; n++) {
      var o = world.players[n];
      if (o.team === p.team) continue;
      var dd = M.dist(p.x, p.y, o.x, o.y);
      if (dd < nd) { nd = dd; nearest = o; }
    }
    // Pressed: pass only after holding 0.4 s; before that, dribble away.
    if (pressed >= 1 && p.possT > 24) {
      if (LP.sim.passing.aiPass(world, p)) return { mx: 0, my: 0, sprint: false, press: false };
    }
    if (pressed >= 1 && nearest && nd < 45) {
      var awayA = M.angleTo(nearest.x, nearest.y, p.x, p.y);
      var goalA = M.angleTo(p.x, p.y, gx, gy);
      var mx = Math.cos(awayA) * 0.7 + Math.cos(goalA) * 0.3;
      var my = Math.sin(awayA) * 0.7 + Math.sin(goalA) * 0.3;
      var ml = M.len(mx, my) || 1;
      return { mx: mx / ml, my: my / ml, sprint: true, press: false };
    }
    // Unpressured: build through a forward teammate after holding a while.
    var fwd = null;
    for (var i = 0; i < world.players.length; i++) {
      var q = world.players[i];
      if (q.team === p.team && q !== p && (q.x - p.x) * LP.sim.pitch.attackDir(p.team) > 80) { fwd = q; break; }
    }
    if (fwd && dGoal > 350 && p.possT > 90 && world.rng.ai.chance(0.05)) {
      if (LP.sim.passing.aiPass(world, p)) return { mx: 0, my: 0, sprint: false, press: false };
    }
    // Dribble at goal, sidestepping a defender straight ahead.
    var a = M.angleTo(p.x, p.y, gx, gy);
    var blocker = nearest;
    var blockD = nd;
    if (blocker && blockD < 45) {
      var side = M.angleDiff(M.angleTo(p.x, p.y, blocker.x, blocker.y), a) > 0 ? -1 : 1;
      a += side * 0.7;
    }
    return { mx: Math.cos(a), my: Math.sin(a), sprint: blockD > 60, press: false };
  };

  // One intent per player per tick, from a single shared snapshot.
  AI.decideIntent = function decideIntent(world, p) {
    var b = world.ball;
    if (p.role === 'GK') return LP.sim.goalkeeper.updateKeeper(world, p);
    // Third-man runner: sprint the lane, whatever else is happening.
    if (world.thirdMan.runnerId === p.id && world.thirdMan.t > 0) {
      return moveToward(p, world.thirdMan.tx, world.thirdMan.ty, true);
    }
    // Intended receiver: run onto the pass, don't wait for it.
    if (!b.owner && b.intended === p.id) {
      return moveToward(p, b.x + b.vx * 0.25, b.y + b.vy * 0.25, true);
    }
    if (b.owner === p) return AI.carrierIntent(world, p);
    if (b.owner) {
      if (b.owner.team === p.team) {
        // Attacking support: hold the shape, pushed up the pitch.
        var anchor = LP.sim.formation.anchorFor(world, p);
        var push = LP.sim.pitch.attackDir(p.team) * 40;
        return moveToward(p, anchor.x + push, anchor.y, false);
      }
      // Defending: the two nearest outfielders press, the rest mark space.
      var d = M.dist(p.x, p.y, b.owner.x, b.owner.y);
      var nearer = 0;
      for (var i = 0; i < world.players.length; i++) {
        var q = world.players[i];
        if (q.team === p.team && q.role !== 'GK' && M.dist(q.x, q.y, b.owner.x, b.owner.y) < d) nearer++;
      }
      if (nearer < 2) {
        var intent = moveToward(p, b.owner.x, b.owner.y, d > 90);
        intent.press = true;
        return intent;
      }
      var a2 = LP.sim.formation.anchorFor(world, p);
      var midX = (a2.x + b.owner.x) / 2, midY = (a2.y + b.owner.y) / 2;
      return moveToward(p, midX, midY, false);
    }
    // Loose ball: the nearest chases it, the rest hold shape.
    var nearest = null, nd = 1e9;
    for (var j = 0; j < world.players.length; j++) {
      var r = world.players[j];
      if (r.team !== p.team || r.role === 'GK') continue;
      var dd = M.dist(r.x, r.y, b.x, b.y);
      if (dd < nd) { nd = dd; nearest = r; }
    }
    if (nearest === p) return moveToward(p, b.x + b.vx * 0.2, b.y + b.vy * 0.2, true);
    var a3 = LP.sim.formation.anchorFor(world, p);
    return moveToward(p, a3.x, a3.y, false);
  };
})();
