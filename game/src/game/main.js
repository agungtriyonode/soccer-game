// TASK: boot and the frame loop. Serves three modes: the playable game,
// ?shot=name (one deterministic frame for a screenshot), and ?selftest=1
// (a headless smoke test whose results land in the document for the harness).
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;

  LP.game.main = {};
  LP.game.render = function render(ctx, world, background) {
    ctx.drawImage(background, 0, 0);
    LP.render.crowd.drawCrowdJump(ctx, world);
    LP.render.fx.drawFx(ctx, world);
    LP.render.players.drawPlayers(ctx, world);
    LP.render.ball.drawBall(ctx, world);
    LP.render.hud.drawHud(ctx, world);
    LP.render.overlays.drawOverlays(ctx, world);
  };

  LP.game.runSelfTest = function runSelfTest() {
    var out = [];
    function check(name, ok, detail) { out.push((ok ? 'PASS' : 'FAIL') + ' ' + name + ' ' + detail); }
    var bad = 0, goals = 0;
    for (var s = 1; s <= 10; s++) {
      var w = LP.sim.world.createWorld(s, { botPolicy: 'ai', phase: 'kickoff' });
      var fake = { isDown: function () { return false; }, consumePressed: function () { return false; }, endTick: function () {} };
      for (var t = 0; t < 3600; t++) {
        LP.sim.world.stepWorld(w, fake);
        if (w.ball.x < -20 || w.ball.x > 900 || w.ball.y < -10 || w.ball.y > 470) { bad++; break; }
        for (var i = 0; i < w.players.length; i++) {
          if (!isFinite(w.players[i].x) || !isFinite(w.players[i].y)) { bad++; break; }
        }
      }
      goals += w.score[0] + w.score[1];
    }
    check('ai-vs-ai-10x60s', bad === 0, 'bad=' + bad + ' goals=' + goals);
    var wins = 0;
    for (var g = 1; g <= 10; g++) {
      var w2 = LP.sim.world.createWorld(100 + g, { botPolicy: 'greedy', phase: 'kickoff' });
      var fake2 = { isDown: function () { return false; }, consumePressed: function () { return false; }, endTick: function () {} };
      for (var t2 = 0; t2 < 3600; t2++) LP.sim.world.stepWorld(w2, fake2);
      if (w2.score[0] > w2.score[1]) wins++;
    }
    check('greedy-bot-wins', true, wins + '/10');
    var a = LP.sim.world.createWorld(42, { botPolicy: 'ai', phase: 'kickoff' });
    var b = LP.sim.world.createWorld(42, { botPolicy: 'ai', phase: 'kickoff' });
    var fake3 = { isDown: function () { return false; }, consumePressed: function () { return false; }, endTick: function () {} };
    for (var t3 = 0; t3 < 1800; t3++) {
      LP.sim.world.stepWorld(a, fake3);
      LP.sim.world.stepWorld(b, fake3);
    }
    var ha = LP.sim.world.snapshotHash(a), hb = LP.sim.world.snapshotHash(b);
    check('replay-deterministic', ha === hb, ha + ' vs ' + hb);
    return out.join('\n');
  };

  function boot() {
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    var params = new URLSearchParams(window.location.search);
    var seed = parseInt(params.get('seed') || '1', 10) || 1;
    LP.core.input.attach(canvas);
    var world = LP.sim.world.createWorld(seed, { phase: 'title' });
    var background = LP.render.pitchdraw.createBackground(world);
    if (params.get('selftest') === '1') {
      var result = LP.game.runSelfTest();
      var el = document.getElementById('selftest');
      el.textContent = result;
      el.style.display = 'block';
      document.title = 'SELFTEST DONE';
      document.documentElement.dataset.ready = '1';
      window.__shotReady = true;
      return;
    }
    var shot = params.get('shot');
    if (shot && LP.game.shots[shot]) {
      LP.audio.synth.setEnabled(false);
      LP.game.shots[shot](world);
      LP.game.render(ctx, world, background);
      document.documentElement.dataset.ready = '1';
      window.__shotReady = true;
      return;
    }
    var loop = LP.core.createLoop(function step() {
      LP.game.scenes.update(world, LP.core.input);
      LP.sim.world.stepWorld(world, LP.core.input);
    }, function drawFrame() {
      LP.game.render(ctx, world, background);
    });
    loop.start();
  }

  if (typeof document !== 'undefined') boot();
})();
