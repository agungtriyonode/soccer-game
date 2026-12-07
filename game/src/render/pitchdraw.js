// TASK: the baked background. Grass stripes, pitch markings, goals with
// nets, ad boards with invented sponsors, and the crowd base — drawn once
// into an offscreen canvas and blitted every frame.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var PD = LP.render.pitchdraw = {};

  var BOARDS = ['LAST PASS', 'NUSA COLA', 'MAKEFUN', 'BOYO AI', 'AZURE', 'EMBER'];

  function line(ctx, x1, y1, x2, y2) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }

  PD.createBackground = function createBackground(world) {
    var cv = document.createElement('canvas');
    cv.width = T.canvasW; cv.height = T.canvasH;
    var ctx = cv.getContext('2d');
    var px = T.pitchX, py = T.pitchY, pw = T.pitchW, ph = T.pitchH;
    // Stadium surround.
    ctx.fillStyle = '#0a0f1e';
    ctx.fillRect(0, 0, T.canvasW, T.canvasH);
    // Mowing stripes.
    for (var s = 0; s < 11; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#35a457' : '#2e9450';
      ctx.fillRect(px + s * (pw / 11), py, pw / 11 + 1, ph);
    }
    // Crowd base (heads added by crowd.js onto this same canvas).
    LP.render.crowd.bakeCrowd(ctx, world);
    // Ad boards: thin strips hugging the pitch, invented sponsors only.
    ctx.fillStyle = '#111827';
    ctx.fillRect(px, py - 7, pw, 7);
    ctx.fillRect(px, py + ph, pw, 7);
    ctx.fillRect(px - 7, py, 7, ph);
    ctx.fillRect(px + pw, py, 7, ph);
    var TXT = LP.render.text;
    ctx.fillStyle = '#f8fafc';
    for (var b = 0; b < 6; b++) {
      var label = BOARDS[b];
      var bx = px + 30 + b * 145;
      TXT.draw(ctx, label, bx, py - 6, 1, b % 2 === 0 ? '#fbbf24' : '#f8fafc');
      TXT.draw(ctx, label, bx, py + ph + 1, 1, b % 2 === 0 ? '#fbbf24' : '#f8fafc');
    }
    // Pitch markings.
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pw, ph);
    line(ctx, px + pw / 2, py, px + pw / 2, py + ph);
    ctx.beginPath(); ctx.arc(px + pw / 2, py + ph / 2, 60, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + pw / 2 - 2, py + ph / 2 - 2, 4, 4);
    // Penalty boxes (120 deep, 220 tall) and goal boxes (50 deep, 140 tall).
    ctx.strokeRect(px, py + ph / 2 - 110, 120, 220);
    ctx.strokeRect(px + pw - 120, py + ph / 2 - 110, 120, 220);
    ctx.strokeRect(px, py + ph / 2 - 70, 50, 140);
    ctx.strokeRect(px + pw - 50, py + ph / 2 - 70, 50, 140);
    ctx.fillRect(px + 88 - 2, py + ph / 2 - 2, 4, 4);
    ctx.fillRect(px + pw - 88 - 2, py + ph / 2 - 2, 4, 4);
    // Corner arcs.
    ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + pw, py, 12, Math.PI / 2, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py + ph, 12, -Math.PI / 2, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + pw, py + ph, 12, Math.PI, Math.PI * 1.5); ctx.stroke();
    // Goals: posts and nets outside the lines.
    PD.drawGoal(ctx, px - 2, py + ph / 2, -1);
    PD.drawGoal(ctx, px + pw + 2, py + ph / 2, 1);
    return cv;
  };

  // A goal mouth: white posts, crossbar, and a meshed net.
  PD.drawGoal = function drawGoal(ctx, gx, cy, dir) {
    var half = T.goalMouth / 2;
    var depth = T.goalDepth;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.min(gx, gx + dir * depth), cy - half, depth, T.goalMouth);
    ctx.strokeStyle = 'rgba(248,250,252,0.55)';
    ctx.lineWidth = 1;
    for (var i = 1; i < 4; i++) {
      var ny = cy - half + (T.goalMouth / 4) * i;
      line(ctx, gx, ny, gx + dir * depth, ny);
    }
    for (var j = 1; j < 3; j++) {
      var nx = gx + dir * (depth / 3) * j;
      line(ctx, nx, cy - half, nx, cy + half);
    }
  };
})();
