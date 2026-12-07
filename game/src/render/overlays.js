// TASK: full-screen overlays per phase: title, kick-off flash, goal
// banner, half-time, and the full-time result with a rematch prompt.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var OV = LP.render.overlays = {};

  OV.drawOverlays = function drawOverlays(ctx, world) {
    var TXT = LP.render.text;
    if (world.phase === 'title') {
      ctx.fillStyle = 'rgba(10,15,30,0.84)';
      ctx.fillRect(0, 0, T.canvasW, T.canvasH);
      TXT.draw(ctx, 'LAST PASS', 480, 120, 6, '#f8fafc', 'center');
      TXT.draw(ctx, 'THE BREAKTHROUGH', 480, 175, 3, '#facc15', 'center');
      TXT.draw(ctx, 'EVERY GOAL BEGINS BEFORE THE SHOT', 480, 225, 2, '#cbd5e1', 'center');
      TXT.draw(ctx, 'AZURE VS EMBER - 5V5 - TWO 45 MINUTE HALVES', 480, 265, 1, '#94a3b8', 'center');
      TXT.draw(ctx, 'WASD MOVE - J PASS - HOLD K TO SHOOT - L SPRINT', 480, 300, 2, '#f8fafc', 'center');
      TXT.draw(ctx, 'SPACE SWITCH PLAYER - R RESTART', 480, 330, 2, '#f8fafc', 'center');
      TXT.draw(ctx, 'CHAIN PASSES TO SHARPEN YOUR SHOT', 480, 360, 1, '#facc15', 'center');
      TXT.draw(ctx, 'THIRD-MAN RUNS OPEN THE NEXT PASS', 480, 378, 1, '#facc15', 'center');
      if (Math.floor(world.tick / 30) % 2 === 0) {
        TXT.draw(ctx, 'PRESS ENTER OR CLICK TO KICK OFF', 480, 430, 2, '#f8fafc', 'center');
      }
      return;
    }
    if (world.phase === 'kickoff' && world.phaseT < 50) {
      var a = 1 - world.phaseT / 50;
      ctx.fillStyle = 'rgba(248,250,252,' + a.toFixed(2) + ')';
      TXT.draw(ctx, 'KICK OFF', 480, 250, 3, '#f8fafc', 'center');
    }
    if (world.phase === 'goal') {
      var t = world.phaseT;
      var ga = t < 10 ? t / 10 : t > 120 ? Math.max(0, (150 - t) / 30) : 1;
      ctx.fillStyle = 'rgba(10,15,30,' + (0.35 * ga).toFixed(2) + ')';
      ctx.fillRect(0, 200, T.canvasW, 140);
      var scorer = world.goalFlash ? world.goalFlash.team : 0;
      TXT.draw(ctx, 'GOAL!', 480, 215, 8, '#facc15', 'center');
      TXT.draw(ctx, LP.core.TEAMS[scorer].name + '  ' + world.score[0] + ' - ' + world.score[1],
        480, 300, 2, '#f8fafc', 'center');
    }
    if (world.phase === 'halftime') {
      ctx.fillStyle = 'rgba(10,15,30,0.7)';
      ctx.fillRect(0, 0, T.canvasW, T.canvasH);
      TXT.draw(ctx, 'HALF TIME', 480, 230, 4, '#f8fafc', 'center');
      TXT.draw(ctx, LP.core.TEAMS[0].short + ' ' + world.score[0] + ' - ' + world.score[1] + ' ' + LP.core.TEAMS[1].short,
        480, 280, 3, '#facc15', 'center');
    }
    if (world.phase === 'fulltime') {
      ctx.fillStyle = 'rgba(10,15,30,0.82)';
      ctx.fillRect(0, 0, T.canvasW, T.canvasH);
      TXT.draw(ctx, 'FULL TIME', 480, 180, 4, '#f8fafc', 'center');
      TXT.draw(ctx, LP.core.TEAMS[0].short + ' ' + world.score[0] + ' - ' + world.score[1] + ' ' + LP.core.TEAMS[1].short,
        480, 235, 3, '#facc15', 'center');
      var result = world.score[0] > world.score[1] ? 'AZURE WIN THE MATCH'
        : world.score[0] < world.score[1] ? 'EMBER WIN THE MATCH' : 'A HARD-FOUGHT DRAW';
      TXT.draw(ctx, result, 480, 285, 2, '#cbd5e1', 'center');
      if (Math.floor(world.tick / 30) % 2 === 0) {
        TXT.draw(ctx, 'PRESS R OR CLICK FOR A REMATCH', 480, 340, 2, '#f8fafc', 'center');
      }
    }
  };
})();
