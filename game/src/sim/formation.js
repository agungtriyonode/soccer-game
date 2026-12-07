// TASK: formations. 1-2-1-1 (keeper, two defenders, one midfielder, one
// forward), mirrored per team. Anchors shift with the ball so the shape
// breathes instead of camping on spots.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;

  var BASE = [
    { role: 'GK', x: 30, y: 230 },
    { role: 'DF', x: 220, y: 130 },
    { role: 'DF', x: 220, y: 330 },
    { role: 'MF', x: 430, y: 230 },
    { role: 'FW', x: 620, y: 230 }
  ];

  LP.sim.formation = {};
  LP.sim.formation.homeFor = function homeFor(team, idx) {
    var b = BASE[idx];
    if (team === 0) return { x: b.x, y: b.y, role: b.role };
    return { x: T.pitchW - b.x, y: b.y, role: b.role };
  };

  // Anchor for off-ball positioning: home, pulled toward the ball.
  LP.sim.formation.anchorFor = function anchorFor(world, p) {
    var pull = p.role === 'FW' ? 0.45 : p.role === 'MF' ? 0.35 : 0.2;
    var ax = p.homeX + (world.ball.x - T.pitchW / 2) * pull;
    var ay = p.homeY + (world.ball.y - T.pitchH / 2) * pull * 0.8;
    if (p.role === 'GK') { ax = p.homeX; ay = p.homeY; }
    return { x: M.clamp(ax, 20, T.pitchW - 20), y: M.clamp(ay, 20, T.pitchH - 20) };
  };

  // Places every player on their home spot. The kicking team's forward takes
  // the ball at the centre spot.
  LP.sim.formation.resetPositions = function resetPositions(world, kickoffTeam) {
    for (var i = 0; i < world.players.length; i++) {
      var p = world.players[i];
      p.x = p.homeX; p.y = p.homeY;
      p.vx = 0; p.vy = 0;
      p.dir = p.team === 0 ? 0 : Math.PI;
      p.tackleCd = 0; p.staggerT = 0; p.chargeT = -1;
      p.diveT = 0; p.reactT = 0; p.thirdManT = 0;
      p.stamina = Math.max(p.stamina, 60);
    }
    var fw = null;
    for (var j = 0; j < world.players.length; j++) {
      if (world.players[j].team === kickoffTeam && world.players[j].role === 'FW') fw = world.players[j];
    }
    var b = world.ball;
    b.x = T.pitchW / 2; b.y = T.pitchH / 2; b.z = 0;
    b.vx = 0; b.vy = 0; b.vz = 0;
    b.owner = null; b.intended = -1; b.passerId = -1; b.trail.length = 0; b.stuckT = 0; b.crossed = '';
    if (fw) {
      fw.x = T.pitchW / 2 - LP.sim.pitch.attackDir(kickoffTeam) * 20;
      fw.y = T.pitchH / 2;
      fw.dir = kickoffTeam === 0 ? 0 : Math.PI;
      LP.sim.ball.giveTo(world, fw);
    }
    world.controlled = null;
    for (var k = 0; k < world.players.length; k++) {
      if (world.players[k].team === 0 && world.players[k].role === 'FW') world.controlled = world.players[k];
    }
  };
})();
