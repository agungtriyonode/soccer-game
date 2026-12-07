// TASK: the third-man run, the other half of the signature mechanic. When a
// pass completes, a third teammate sprints diagonally into open space ahead
// of the receiver, opening the next pass in the chain. The run is real: the
// runner moves, the AI looks for him, and the pass can actually reach him.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var M = LP.core.mathx;
  var TM = LP.sim.thirdman = {};

  TM.createThirdMan = function createThirdMan() {
    return { runnerId: -1, tx: 0, ty: 0, t: 0 };
  };

  TM.clearThirdMan = function clearThirdMan(world) {
    world.thirdMan.runnerId = -1;
    world.thirdMan.t = 0;
  };

  TM.triggerThirdMan = function triggerThirdMan(world, passer, receiver) {
    var dir = LP.sim.pitch.attackDir(receiver.team);
    var best = null, bestScore = -1e9;
    for (var i = 0; i < world.players.length; i++) {
      var q = world.players[i];
      if (q.team !== receiver.team || q === passer || q === receiver || q.role === 'GK') continue;
      // Target lane: ahead of the receiver toward goal, on the open side.
      var tx = M.clamp(receiver.x + dir * 130, 60, T.pitchW - 60);
      var ty = M.clamp(receiver.y + (receiver.y < T.pitchH / 2 ? 90 : -90), 40, T.pitchH - 40);
      var nearestOpp = 1e9;
      for (var j = 0; j < world.players.length; j++) {
        var o = world.players[j];
        if (o.team !== receiver.team) nearestOpp = Math.min(nearestOpp, M.dist(o.x, o.y, tx, ty));
      }
      var forward = (tx - q.x) * dir;
      var score = Math.min(nearestOpp, 240) + forward * 0.5 - M.dist(q.x, q.y, tx, ty) * 0.3;
      if (score > bestScore) { bestScore = score; best = { q: q, tx: tx, ty: ty }; }
    }
    if (!best) return;
    world.thirdMan.runnerId = best.q.id;
    world.thirdMan.tx = best.tx;
    world.thirdMan.ty = best.ty;
    world.thirdMan.t = T.thirdManTicks;
    best.q.thirdManT = T.thirdManTicks;
  };

  TM.tickThirdMan = function tickThirdMan(world) {
    var tm = world.thirdMan;
    if (tm.runnerId < 0) return;
    tm.t--;
    var r = world.players[tm.runnerId];
    if (r) r.thirdManT = Math.max(0, tm.t);
    if (tm.t <= 0 || !world.ball.owner || world.ball.owner.team !== (r ? r.team : -1)) {
      TM.clearThirdMan(world);
      if (r) r.thirdManT = 0;
    }
  };
})();
