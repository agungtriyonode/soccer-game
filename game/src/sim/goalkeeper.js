// TASK: goalkeeper. Holds the line near the ball's height, reacts 10 frames
// after a shot is recognised, dives at 340 px/s for 15 frames. A slow low
// ball is caught; a fast or high one is parried 50% of the time, else it is
// a goal. After a catch the keeper holds, then distributes to a defender.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var GK = LP.sim.goalkeeper = {};

  GK.updateKeeper = function updateKeeper(world, k) {
    var b = world.ball;
    var gx = LP.sim.pitch.defendX(k.team);
    var dir = k.team === 0 ? 1 : -1; // facing into the pitch
    if (k.diveT > 0) {
      k.x += k.diveVx / 60;
      k.y += k.diveVy / 60;
      k.diveT--;
      return { mx: 0, my: 0 };
    }
    // Shot recognition: loose ball travelling at our goal, fast and close.
    var towardUs = (k.team === 0 && b.vx < -320) || (k.team === 1 && b.vx > 320);
    var nearGoal = Math.abs(b.x - gx) < 340;
    if (!b.owner && towardUs && nearGoal && b.z < 90 && k.reactT === 0) k.reactT = T.keeperReactTicks;
    if (k.reactT > 0) {
      k.reactT--;
      if (k.reactT === 0) {
        // Dive toward the predicted crossing height.
        var t = Math.abs(b.x - gx) / Math.max(1, Math.abs(b.vx));
        var iy = M.clamp(b.y + b.vy * t, LP.sim.pitch.mouthTop, LP.sim.pitch.mouthBottom);
        var a = M.angleTo(k.x, k.y, gx + dir * 12, iy);
        k.diveVx = Math.cos(a) * T.keeperDiveSpeed;
        k.diveVy = Math.sin(a) * T.keeperDiveSpeed;
        k.diveT = T.keeperDiveTicks;
      }
    }
    // Holding the ball after a catch: wait, then distribute.
    if (b.owner === k) {
      k.holdT = (k.holdT || 0) + 1;
      if (k.holdT >= T.keeperHoldTicks) {
        k.holdT = 0;
        LP.sim.passing.aiPass(world, k);
      }
      return { mx: 0, my: 0 };
    }
    k.holdT = 0;
    // Positioning: on the line, tracking the ball's height.
    var tx = gx + dir * 14;
    var ty = M.clamp(b.y, LP.sim.pitch.mouthTop + 8, LP.sim.pitch.mouthBottom - 8);
    var dx = tx - k.x, dy = ty - k.y;
    var d = M.len(dx, dy);
    if (d < 2) return { mx: 0, my: 0 };
    var sp = Math.min(T.keeperLateral, d * 6) / T.keeperLateral;
    return { mx: (dx / d) * sp, my: (dy / d) * sp, sprint: false, press: false };
  };

  // Called after the ball moves: catch or parry when it reaches the keeper.
  // A let-through is final for this shot: without the no-save mark the
  // 55% parry would re-roll every tick the ball stays in reach.
  GK.trySave = function trySave(world, k) {
    var b = world.ball;
    if (b.owner) return;
    if (k.id === b.kickerId && world.tick - b.kickTick < 12) return;
    if (k.id === b.noSaveId && world.tick - b.noSaveTick < 30) return;
    var gx = LP.sim.pitch.defendX(k.team);
    if (Math.abs(b.x - gx) > 70) return;
    var reach = k.diveT > 0 ? T.keeperDiveReach : T.keeperReach;
    if (M.dist(k.x, k.y, b.x, b.y) > reach) return;
    if (b.z >= T.keeperCatchZ || LP.sim.ball.speed(b) >= T.keeperCatchSpeed) {
      // Too hot to hold: parry 50%, else it flies on (a goal, or wide).
      if (!world.rng.keeper.chance(T.keeperDeflect)) {
        b.noSaveId = k.id;
        b.noSaveTick = world.tick;
        return;
      }
      var away = k.team === 0 ? 1 : -1;
      var a = world.rng.keeper.range(-0.9, 0.9) + (away > 0 ? 0 : Math.PI);
      var sp = LP.sim.ball.speed(b) * 0.5;
      LP.sim.ball.kickBall(world, Math.cos(a) * sp, Math.sin(a) * sp, 120, k);
      b.lastTouch = k.team;
      LP.sim.events.log(world, 'save', LP.core.TEAMS[k.team].short + ' keeper parries');
      return;
    }
    LP.sim.ball.giveTo(world, k);
    LP.sim.events.log(world, 'save', LP.core.TEAMS[k.team].short + ' keeper claims it');
  };
})();
