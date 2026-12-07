// TASK: player state and movement. Arcade velocity (no acceleration model):
// an intent sets a target velocity, stamina and ball-carry scale it.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;

  LP.sim.createPlayer = function createPlayer(id, team, role, num, x, y) {
    return { id: id, team: team, role: role, num: num, x: x, y: y,
      vx: 0, vy: 0, dir: team === 0 ? 0 : Math.PI,
      stamina: T.staminaMax, sprintLock: false,
      tackleCd: 0, staggerT: 0, press: false, runPhase: 0, possT: 0,
      homeX: x, homeY: y, targetX: x, targetY: y,
      hasBall: false, chargeT: -1, diveT: 0, diveVx: 0, diveVy: 0, reactT: 0,
      aiState: 'hold', thirdManT: 0 };
  };

  // Effective top speed for this player under this intent.
  LP.sim.playerTopSpeed = function playerTopSpeed(world, p, intent) {
    var sp = intent.sprint && !p.sprintLock ? T.sprintSpeed : T.jogSpeed;
    if (world.ball.owner === p) sp *= T.ballCarryMul;
    if (p.stamina < T.staminaLow) sp *= T.staminaLowSpeedMul;
    if (intent.press) sp *= T.pressSpeedMul;
    if (p.thirdManT > 0) sp *= T.thirdManSpeedMul;
    return sp;
  };

  // Moves one player for a tick. Intent: {mx, my, sprint, press}.
  // Returns nothing; p.vx/vy hold the applied velocity for separation use.
  LP.sim.stepPlayer = function stepPlayer(world, p, intent) {
    if (p.staggerT > 0) { p.staggerT--; intent = { mx: 0, my: 0, sprint: false, press: false }; }
    if (p.tackleCd > 0) p.tackleCd--;
    p.possT = world.ball.owner === p ? p.possT + 1 : 0;
    var top = LP.sim.playerTopSpeed(world, p, intent);
    var tx = intent.mx * top, ty = intent.my * top;
    p.vx = tx; p.vy = ty;
    p.x += tx / 60;
    p.y += ty / 60;
    if (tx !== 0 || ty !== 0) p.dir = Math.atan2(ty, tx);
    p.runPhase += M.len(tx, ty) / 60 * 0.09;
    p.press = !!intent.press;
    var c = LP.sim.pitch.clampInside(p.x, p.y, T.playerRadius);
    p.x = c.x; p.y = c.y;
    LP.sim.stamina.updateStamina(world, p, intent);
    p.hasBall = world.ball.owner === p;
  };

  // Pushes overlapping players apart (two passes, order by id for determinism).
  LP.sim.separatePlayers = function separatePlayers(world) {
    var ps = world.players;
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < ps.length; i++) {
        for (var j = i + 1; j < ps.length; j++) {
          var a = ps[i], b = ps[j];
          var dx = b.x - a.x, dy = b.y - a.y;
          var d = M.len(dx, dy);
          var min = T.playerRadius * 2 - 1;
          if (d > 0.01 && d < min) {
            var push = (min - d) / 2;
            var nx = dx / d, ny = dy / d;
            a.x -= nx * push; a.y -= ny * push;
            b.x += nx * push; b.y += ny * push;
          }
        }
      }
    }
  };
})();
