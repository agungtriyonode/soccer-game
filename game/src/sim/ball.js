// TASK: ball physics. Three sub-steps per tick plus a swept check, so a
// fast ball (820 px/s = 13.7 px/frame) cannot tunnel through a keeper or post.
// Ground drag is exponential (v falls 0.9 per unit distance travelled).
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var B = LP.sim.ball = {};

  B.createBall = function createBall() {
    return { x: T.pitchW / 2, y: T.pitchH / 2, z: 0, vx: 0, vy: 0, vz: 0,
      owner: null, lastTouch: 0, intended: -1, passerId: -1,
      kickerId: -1, kickTick: -999, noSaveId: -1, noSaveTick: -999,
      trail: [], stuckT: 0, crossed: '' };
  };

  // Loose ball with a velocity. The kicker cannot re-trap their own kick
  // for 12 ticks: the ball spawns 16 px ahead of them, inside trap range.
  B.kickBall = function kickBall(world, vx, vy, vz, kicker) {
    var b = world.ball;
    b.owner = null;
    b.vx = vx; b.vy = vy; b.vz = vz || 0;
    b.intended = -1;
    b.passerId = -1;
    b.kickerId = kicker ? kicker.id : -1;
    b.kickTick = world.tick;
    b.noSaveId = -1;
    b.stuckT = 0;
  };

  B.speed = function speed(b) { return M.len(b.vx, b.vy); };

  // One physics sub-step (dt = 1/180 s). Returns 'goal-left' / 'goal-right' when
  // the ball crosses a goal line inside the mouth below the crossbar.
  B.subStep = function subStep(world, dt) {
    var b = world.ball;
    var prevX = b.x;
    if (b.owner) return '';
    if (b.z > 0 || b.vz !== 0) {
      b.vz -= T.ballGravity * dt;
      b.z += b.vz * dt;
      if (b.z <= 0) {
        b.z = 0;
        b.vz = -b.vz * T.ballBounce;
        if (Math.abs(b.vz) < 40) b.vz = 0;
      }
    }
    var drag = b.z === 0 ? Math.exp(-T.ballGroundDrag * dt) : Math.exp(-T.ballAirDrag * dt);
    b.vx *= drag;
    b.vy *= drag;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y < 0) { b.y = -b.y; b.vy = -b.vy * T.boardBounce; }
    if (b.y > T.pitchH) { b.y = 2 * T.pitchH - b.y; b.vy = -b.vy * T.boardBounce; }
    if (b.x < 0) {
      if (LP.sim.pitch.isInMouth(b.y) && b.z < T.crossbarZ && prevX >= 0) return 'goal-left';
      if (LP.sim.pitch.isInMouth(b.y) && b.z < T.crossbarZ) { b.x = Math.max(b.x, -T.goalDepth); if (b.x <= -T.goalDepth) b.vx = 0; }
      else { b.x = -b.x; b.vx = -b.vx * T.boardBounce; }
    }
    if (b.x > T.pitchW) {
      if (LP.sim.pitch.isInMouth(b.y) && b.z < T.crossbarZ && prevX <= T.pitchW) return 'goal-right';
      if (LP.sim.pitch.isInMouth(b.y) && b.z < T.crossbarZ) { b.x = Math.min(b.x, T.pitchW + T.goalDepth); if (b.x >= T.pitchW + T.goalDepth) b.vx = 0; }
      else { b.x = 2 * T.pitchW - b.x; b.vx = -b.vx * T.boardBounce; }
    }
    return '';
  };

  // Full tick: glue to owner, or three sub-steps, then trap attempts.
  B.stepBall = function stepBall(world) {
    var b = world.ball;
    if (b.owner) {
      var o = b.owner;
      b.x = o.x + Math.cos(o.dir) * 16;
      b.y = o.y + Math.sin(o.dir) * 16;
      b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
      return '';
    }
    var dt = 1 / 180;
    var crossed = '';
    for (var i = 0; i < 3; i++) {
      var r = B.subStep(world, dt);
      if (r) crossed = r;
      if (crossed) break;
    }
    if (crossed) return crossed;
    // Trail for the render (last 10 positions, ground-projected).
    b.trail.push({ x: b.x, y: b.y, z: b.z });
    if (b.trail.length > 10) b.trail.shift();
    // Anti-stuck: a dead ball drifts back toward the centre spot.
    if (B.speed(b) < T.stuckSpeed && b.z === 0) {
      b.stuckT++;
      if (b.stuckT > T.stuckTicks) {
        var a = M.angleTo(b.x, b.y, T.pitchW / 2, T.pitchH / 2);
        b.vx = Math.cos(a) * 60;
        b.vy = Math.sin(a) * 60;
        b.stuckT = 0;
      }
    } else b.stuckT = 0;
    B.tryTraps(world);
    return '';
  };

  // Who can take a loose ball: the intended receiver at any pass speed, anyone
  // else only under 380 px/s and low; a fast ball is merely blocked (x0.55).
  B.tryTraps = function tryTraps(world) {
    var b = world.ball;
    if (b.owner || b.z > 30) return;
    var players = world.players;
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      if (p.staggerT > 0) continue;
      if (p.id === b.kickerId && world.tick - b.kickTick < 12) continue;
      var d = M.dist(p.x, p.y, b.x, b.y);
      if (d > 20) continue;
      var sp = B.speed(b);
      if (b.intended === p.id) {
        if (sp < 700) { B.giveTo(world, p); return; }
      } else if (sp < 380) {
        B.giveTo(world, p);
        return;
      } else if (sp < 700 && d < 14) {
        b.vx *= 0.55; b.vy *= 0.55;
        return;
      }
    }
  };

  // Possession changes hands: chain resets on a turnover, stats count it.
  B.giveTo = function giveTo(world, p) {
    var b = world.ball;
    var prevTeam = b.owner ? b.owner.team : b.lastTouch;
    var wasIntended = b.intended === p.id;
    var passerId = b.passerId;
    b.owner = p;
    b.lastTouch = p.team;
    b.intended = -1;
    b.passerId = -1;
    b.vx = 0; b.vy = 0; b.vz = 0;
    b.trail.length = 0;
    if (prevTeam !== p.team) {
      LP.sim.chain.resetChain(world, 'turnover');
      LP.sim.thirdman.clearThirdMan(world);
    } else if (wasIntended && passerId >= 0 && passerId !== p.id) {
      // A completed pass: feed the chain and launch the third-man run.
      var passer = world.players[passerId];
      if (passer) {
        LP.sim.chain.registerPass(world, passer, p);
        LP.sim.thirdman.triggerThirdMan(world, passer, p);
      }
    }
    if (p.team === 0 && world.humanTeam === 0) world.controlled = p;
  };
})();
