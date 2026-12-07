// TASK: transient effects. The pass chain's fading trail, the shot's line,
// and the goal net rippling after a goal.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var FX = LP.render.fx = {};

  function fxPx(x) { return T.pitchX + x; }
  function fxPy(y) { return T.pitchY + y; }

  FX.drawFx = function drawFx(ctx, world) {
    // Pass trail: the last three completed passes, fading over 1.5 s.
    var trail = world.chain.trail;
    for (var i = 0; i < trail.length; i++) {
      var seg = trail[i];
      var age = world.tick - seg.tick;
      if (age > 90) continue;
      var a = (1 - age / 90) * 0.7;
      ctx.strokeStyle = 'rgba(147,197,253,' + a.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(fxPx(seg.x1), fxPy(seg.y1));
      ctx.lineTo(fxPx(seg.x2), fxPy(seg.y2));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Shot line: from the strike point to the ball, briefly.
    if (world.shotFrom && world.tick - world.shotFrom.tick < 45) {
      var s = world.shotFrom;
      var sa = (1 - (world.tick - s.tick) / 45) * 0.6;
      ctx.strokeStyle = 'rgba(251,146,60,' + sa.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(fxPx(s.x), fxPy(s.y));
      ctx.lineTo(fxPx(world.ball.x), fxPy(world.ball.y) - world.ball.z * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Net ripple on the goal that was just scored in.
    if (world.goalFlash) {
      var gf = world.goalFlash;
      var amp = (gf.t / T.goalTicks) * 4;
      var gx = gf.team === 0 ? T.pitchX + T.pitchW : T.pitchX;
      var dir = gf.team === 0 ? 1 : -1;
      var cy = T.pitchY + T.pitchH / 2;
      ctx.strokeStyle = 'rgba(248,250,252,0.8)';
      ctx.lineWidth = 1;
      for (var n = 0; n < 3; n++) {
        var ny = cy - T.goalMouth / 2 + 20 + n * 40;
        var wave = Math.sin(world.tick * 0.5 + n) * amp;
        ctx.beginPath();
        ctx.moveTo(gx, ny);
        ctx.lineTo(gx + dir * (T.goalDepth + wave), ny);
        ctx.stroke();
      }
    }
  };
})();
