// TASK: the broadcast HUD. Scoreboard and clock up top, the CHAIN badge on
// the left, a possession bar on the right, the latest event, and the
// controls hint along the bottom strip.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var HUD = LP.render.hud = {};

  HUD.drawHud = function drawHud(ctx, world) {
    var TXT = LP.render.text;
    // Top bar.
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, T.canvasW, 40);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 40, T.canvasW, 2);
    // Scoreboard, centred.
    var sc = LP.core.TEAMS[0].short + ' ' + world.score[0] + ' - ' + world.score[1] + ' ' + LP.core.TEAMS[1].short;
    TXT.draw(ctx, sc, 480, 6, 2, '#f8fafc', 'center');
    var minute = LP.sim.match.displayMinute(world) + "'";
    var halfLabel = world.half === 1 ? '1ST HALF' : '2ND HALF';
    TXT.draw(ctx, minute + '  ' + halfLabel, 480, 26, 1, '#cbd5e1', 'center');
    // Chain badge (left) or the game mark.
    if (world.chain.level > 0) {
      TXT.draw(ctx, 'CHAIN x' + world.chain.level, 16, 6, 2, '#facc15');
      for (var p = 0; p < 5; p++) {
        ctx.fillStyle = p < world.chain.level ? '#facc15' : '#334155';
        ctx.fillRect(16 + p * 12, 26, 9, 6);
      }
    } else {
      TXT.draw(ctx, 'LAST PASS', 16, 6, 2, '#94a3b8');
      TXT.draw(ctx, 'BUILD THE CHAIN', 16, 26, 1, '#64748b');
    }
    // Possession bar (right).
    var tot = world.stats.possession[0] + world.stats.possession[1];
    var share = tot > 0 ? world.stats.possession[0] / tot : 0.5;
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(806, 10, 138, 8);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(806, 10, 138 * share, 8);
    TXT.draw(ctx, 'POSS ' + Math.round(share * 100) + '-' + Math.round((1 - share) * 100), 806, 24, 1, '#cbd5e1');
    // Latest event.
    var ev = world.events[world.events.length - 1];
    if (ev && world.tick - ev.tick < 240) {
      TXT.draw(ctx, ev.text, 944, 26, 1, '#fbbf24', 'right');
    }
    // Controls hint along the bottom strip, on its own dark bar so the
    // crowd dots behind it never fight the text.
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 526, T.canvasW, 14);
    TXT.draw(ctx, 'WASD MOVE - J PASS - HOLD K SHOOT - L SPRINT - SPACE SWITCH - R RESTART',
      480, 528, 1, 'rgba(248,250,252,0.75)', 'center');
  };
})();
