// TASK: drawing the ball. White with dark panels, a ground shadow that
// shrinks as it rises, and a fading trail so a fast ball stays readable.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var RB = LP.render.ball = {};

  RB.drawBall = function drawBall(ctx, world) {
    var b = world.ball;
    var gx = T.pitchX + b.x, gy = T.pitchY + b.y;
    var lift = b.z * 0.5;
    // Trail: last positions, fading.
    for (var i = 0; i < b.trail.length; i++) {
      var tp = b.trail[i];
      var a = (i / b.trail.length) * 0.35;
      ctx.fillStyle = 'rgba(248,250,252,' + a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(T.pitchX + tp.x, T.pitchY + tp.y - tp.z * 0.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ground shadow: smaller and fainter the higher the ball.
    var shScale = Math.max(0.35, 1 - b.z / 220);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.35 * shScale).toFixed(2) + ')';
    ctx.beginPath(); ctx.ellipse(gx, gy + 5, 8 * shScale, 3.5 * shScale, 0, 0, Math.PI * 2); ctx.fill();
    // The ball itself, lifted by its height.
    var r = 7 * (1 + b.z / 500);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(gx, gy - lift, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(gx, gy - lift, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath(); ctx.arc(gx - 2, gy - lift - 1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx + 3, gy - lift + 2, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx + 1, gy - lift - 3.5, 1.4, 0, Math.PI * 2); ctx.fill();
    // Speed streak on a hard shot.
    var sp = LP.sim.ball.speed(b);
    if (sp > 500 && !b.owner) {
      ctx.strokeStyle = 'rgba(248,250,252,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy - lift);
      ctx.lineTo(gx - b.vx * 0.03, gy - lift - b.vy * 0.03);
      ctx.stroke();
    }
  };
})();
