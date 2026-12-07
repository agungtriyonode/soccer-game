// TASK: drawing the players. Procedural 28 px sprites: jersey circle, head,
// shirt number, run-cycle legs, facing tick. The controlled player gets a
// ring, a stamina bar and a charge meter; the third-man runner gets a lane.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var PL = LP.render.players = {};

  function plPx(x) { return T.pitchX + x; }
  function plPy(y) { return T.pitchY + y; }

  PL.drawPlayers = function drawPlayers(ctx, world) {
    var ps = world.players.slice().sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < ps.length; i++) PL.drawPlayer(ctx, world, ps[i]);
    PL.drawPassLane(ctx, world);
    PL.drawThirdManLane(ctx, world);
  };

  PL.drawPlayer = function drawPlayer(ctx, world, p) {
    var team = LP.core.TEAMS[p.team];
    var x = plPx(p.x), y = plPy(p.y);
    var r = T.playerRadius;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.8, r * 0.9, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    var diving = p.role === 'GK' && p.diveT > 0;
    // Run-cycle legs (not while diving).
    if (!diving) {
      var moving = M.len(p.vx, p.vy) > 20;
      var swing = moving ? Math.sin(p.runPhase) * 5 : 0;
      ctx.strokeStyle = team.shorts;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y + r * 0.6); ctx.lineTo(x + swing, y + r * 1.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + r * 0.6); ctx.lineTo(x - swing, y + r * 1.1); ctx.stroke();
    }
    // Controlled ring.
    if (world.controlled === p) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(x, y - r - 12); ctx.lineTo(x - 5, y - r - 20); ctx.lineTo(x + 5, y - r - 20); ctx.closePath(); ctx.fill();
    }
    // Body: keepers wear yellow, outfielders their team jersey.
    // A diving keeper is drawn stretched along the dive, arms reaching.
    if (diving) {
      var da = Math.atan2(p.diveVy, p.diveVx);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(da);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8b98a';
      ctx.beginPath(); ctx.arc(12, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8b98a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(21, -7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(21, 7); ctx.stroke();
      ctx.restore();
      LP.render.text.draw(ctx, String(p.num), x, y - 3, 1, '#422006', 'center');
    } else {
      ctx.fillStyle = p.role === 'GK' ? '#facc15' : team.jersey;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = p.role === 'GK' ? '#a16207' : team.jerseyDark;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      // Head, offset toward the facing direction.
      ctx.fillStyle = '#e8b98a';
      ctx.beginPath(); ctx.arc(x + Math.cos(p.dir) * 4, y + Math.sin(p.dir) * 4 - 2, 5, 0, Math.PI * 2); ctx.fill();
      // Shirt number.
      var numColor = p.role === 'GK' ? '#422006' : '#f8fafc';
      LP.render.text.draw(ctx, String(p.num), x, y - 3, 1, numColor, 'center');
      // Facing tick.
      ctx.strokeStyle = 'rgba(248,250,252,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(p.dir) * (r + 5), y + Math.sin(p.dir) * (r + 5)); ctx.stroke();
    }
    // Press marker.
    if (p.press && p.role !== 'GK') {
      LP.render.text.draw(ctx, '!', x + r + 2, y - r - 6, 1, '#fb923c');
    }
    // Stamina bar above the controlled player; low stamina shows red.
    if (world.controlled === p) {
      var w = 30;
      var frac = p.stamina / T.staminaMax;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x - w / 2, y - r - 28, w, 5);
      ctx.fillStyle = frac < 0.25 ? '#ef4444' : frac < 0.5 ? '#facc15' : '#22c55e';
      ctx.fillRect(x - w / 2, y - r - 28, w * frac, 5);
    }
    // Charge meter while winding up a shot.
    if (p.chargeT >= 0) {
      var cw = 34;
      var cf = p.chargeT / T.shotChargeMax;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x - cw / 2, y + r + 8, cw, 6);
      ctx.fillStyle = cf >= 0.625 ? '#fb923c' : '#facc15';
      ctx.fillRect(x - cw / 2, y + r + 8, cw * cf, 6);
    }
  };

  // Dashed line from the carrier to the best pass target (human only).
  PL.drawPassLane = function drawPassLane(ctx, world) {
    var p = world.controlled;
    if (!p || world.ball.owner !== p || world.phase !== 'play') return;
    var move = { x: Math.cos(p.dir), y: Math.sin(p.dir) };
    var target = LP.sim.passing.chooseTarget(world, p, move.x, move.y);
    if (!target) return;
    ctx.strokeStyle = 'rgba(248,250,252,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(plPx(p.x), plPy(p.y)); ctx.lineTo(plPx(target.x), plPy(target.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(plPx(target.x), plPy(target.y), 15, 0, Math.PI * 2); ctx.stroke();
  };

  // The third-man lane: dashed arrow from runner to the open space.
  PL.drawThirdManLane = function drawThirdManLane(ctx, world) {
    var tm = world.thirdMan;
    if (tm.runnerId < 0) return;
    var r = world.players[tm.runnerId];
    if (!r) return;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(plPx(r.x), plPy(r.y)); ctx.lineTo(plPx(tm.tx), plPy(tm.ty)); ctx.stroke();
    ctx.setLineDash([]);
    var a = M.angleTo(r.x, r.y, tm.tx, tm.ty);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(plPx(tm.tx), plPy(tm.ty));
    ctx.lineTo(plPx(tm.tx) - Math.cos(a - 0.4) * 12, plPy(tm.ty) - Math.sin(a - 0.4) * 12);
    ctx.lineTo(plPx(tm.tx) - Math.cos(a + 0.4) * 12, plPy(tm.ty) - Math.sin(a + 0.4) * 12);
    ctx.closePath(); ctx.fill();
    LP.render.text.draw(ctx, '3RD MAN', plPx(tm.tx), plPy(tm.ty) - 22, 1, '#facc15', 'center');
  };
})();
