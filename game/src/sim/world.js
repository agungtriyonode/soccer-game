// TASK: the world. createWorld builds everything from one seed; stepWorld
// advances one fixed tick. No DOM is touched here, so the Node harness can
// load these files directly and run bot matches.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var W = LP.sim.world = {};

  W.createWorld = function createWorld(seed, opts) {
    opts = opts || {};
    var rng = LP.core.makeStreams(seed);
    var world = {
      seed: seed, rng: rng, tick: 0,
      phase: opts.phase || 'title', phaseT: 0,
      half: 1, clockS: 0, score: [0, 0],
      players: [], ball: LP.sim.ball.createBall(),
      chain: LP.sim.chain.createChain(),
      thirdMan: LP.sim.thirdman.createThirdMan(),
      stats: LP.sim.stats.createStats(),
      events: [],
      crowdExcite: 0.15, goalFlash: null,
      kickoffTeam: 0, firstKickoff: 0, concededTeam: 1,
      controlled: null, humanTeam: 0,
      botPolicy: opts.botPolicy || 'human',
      passFrom: null, passTo: null, shotFrom: null,
      shotMode: null
    };
    for (var team = 0; team < 2; team++) {
      for (var idx = 0; idx < 5; idx++) {
        var home = LP.sim.formation.homeFor(team, idx);
        var p = LP.sim.createPlayer(team * 5 + idx, team, home.role, idx + 1, home.x, home.y);
        p.homeX = home.x; p.homeY = home.y;
        world.players.push(p);
      }
    }
    LP.sim.formation.resetPositions(world, 0);
    world.phase = opts.phase || 'title';
    world.phaseT = 0;
    return world;
  };

  // One tick. Input is the keyboard snapshot (real or injected).
  W.stepWorld = function stepWorld(world, input) {
    world.tick++;
    world.phaseT++;
    if (world.goalFlash) {
      world.goalFlash.t--;
      if (world.goalFlash.t <= 0) world.goalFlash = null;
    }
    world.crowdExcite += (0.12 - world.crowdExcite) * 0.002;
    if (world.phase === 'play') {
      var intents = [];
      for (var i = 0; i < world.players.length; i++) {
        var p = world.players[i];
        var intent;
        if (p.role === 'GK') intent = LP.sim.goalkeeper.updateKeeper(world, p);
        else if (world.botPolicy === 'ai') intent = LP.sim.ai.decideIntent(world, p);
        else if (world.botPolicy === 'human' && p.team === 0 && p === world.controlled) intent = LP.sim.controls.humanIntent(world, input);
        else if (world.botPolicy === 'greedy' && p.team === 0 && world.ball.owner === p) intent = LP.sim.controls.greedyIntent(world, p);
        else intent = LP.sim.ai.decideIntent(world, p);
        intents.push(intent);
      }
      for (var j = 0; j < world.players.length; j++) LP.sim.stepPlayer(world, world.players[j], intents[j]);
      LP.sim.separatePlayers(world);
      var crossed = LP.sim.ball.stepBall(world);
      if (crossed) LP.sim.rules.checkGoal(world, crossed);
      for (var k = 0; k < world.players.length; k++) {
        var q = world.players[k];
        if (q.role === 'GK') LP.sim.goalkeeper.trySave(world, q);
        else LP.sim.tackle.tryTackle(world, q);
      }
      LP.sim.chain.tickChain(world);
      LP.sim.thirdman.tickThirdMan(world);
      LP.sim.stats.updateStats(world);
    } else if (world.phase === 'goal') {
      LP.sim.ball.stepBall(world);
    }
    LP.sim.match.updateMatch(world);
    if (input && input.endTick) input.endTick();
  };

  // Short deterministic fingerprint of the match state, for replay tests.
  W.snapshotHash = function snapshotHash(world) {
    var s = world.score[0] + '-' + world.score[1] + '|' + Math.round(world.clockS * 60) + '|';
    for (var i = 0; i < world.players.length; i++) {
      var p = world.players[i];
      s += Math.round(p.x) + ',' + Math.round(p.y) + ',' + Math.round(p.stamina) + ';';
    }
    var b = world.ball;
    s += 'b' + Math.round(b.x) + ',' + Math.round(b.y) + ',' + Math.round(b.z);
    var h = 2166136261;
    for (var j = 0; j < s.length; j++) {
      h ^= s.charCodeAt(j);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  };
})();
