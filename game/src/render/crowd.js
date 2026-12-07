// TASK: the crowd. ~420 seeded heads fill the stands around the pitch;
// on a goal the excitement value makes them jump and wave flags.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var CR = LP.render.crowd = {};

  var SKINS = ['#e8b98a', '#c98d5f', '#8d5524', '#f1c27d', '#e0ac69'];
  var SHIRTS = ['#2563eb', '#ea580c', '#f8fafc', '#facc15', '#22c55e', '#a855f7', '#ef4444', '#0ea5e9'];

  // Bakes heads onto the background canvas and records their spots for jumps.
  CR.bakeCrowd = function bakeCrowd(ctx, world) {
    var rng = LP.core.makeRng(world.seed ^ 0xC20D);
    var heads = [];
    function strip(x0, y0, x1, y1) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      var rows = Math.max(1, Math.floor((y1 - y0) / 9));
      var cols = Math.max(1, Math.floor((x1 - x0) / 9));
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var hx = x0 + 5 + c * 9 + rng.range(-2, 2);
          var hy = y0 + 5 + r * 9 + rng.range(-2, 2);
          var col = rng.next() < 0.55 ? SKINS[rng.int(SKINS.length)] : SHIRTS[rng.int(SHIRTS.length)];
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, Math.PI * 2); ctx.fill();
          heads.push({ x: hx, y: hy, phase: rng.range(0, 6.28), color: col });
        }
      }
    }
    strip(0, 40, T.canvasW, 53);
    strip(0, 527, T.canvasW, 540);
    strip(0, 53, 33, 527);
    strip(927, 53, T.canvasW, 527);
    world.crowdHeads = heads;
  };

  // Jumping heads and flags while the crowd is excited (goalFlash / goals).
  CR.drawCrowdJump = function drawCrowdJump(ctx, world) {
    var ex = world.crowdExcite;
    if (ex < 0.3) return;
    var heads = world.crowdHeads || [];
    for (var i = 0; i < heads.length; i += 2) {
      var h = heads[i];
      var jump = Math.abs(Math.sin(world.tick * 0.25 + h.phase)) * 7 * ex;
      if (jump < 1) continue;
      ctx.fillStyle = h.color;
      ctx.beginPath(); ctx.arc(h.x, h.y - jump, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    if (world.goalFlash) {
      var flagColors = ['#facc15', '#f8fafc', '#2563eb', '#ea580c'];
      for (var f = 0; f < 24; f++) {
        var fx = 60 + (f * 37) % 840;
        var fy = 46 - Math.abs(Math.sin(world.tick * 0.3 + f)) * 5 * ex;
        ctx.fillStyle = flagColors[f % 4];
        ctx.beginPath();
        ctx.moveTo(fx, fy); ctx.lineTo(fx + 8, fy + 3); ctx.lineTo(fx, fy + 6);
        ctx.closePath(); ctx.fill();
      }
    }
  };
})();
