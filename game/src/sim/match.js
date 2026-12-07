// TASK: match phases and the clock. Two 75 s halves (shown as 45'),
// a 4 s halftime, a goal celebration, then full time. The clock only runs
// while the ball is in play.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var MT = LP.sim.match = {};

  MT.setPhase = function setPhase(world, phase) {
    world.phase = phase;
    world.phaseT = 0;
  };

  // Display minute: half 1 shows 1'-45', half 2 shows 46'-90'.
  MT.displayMinute = function displayMinute(world) {
    var inHalf = world.clockS - (world.half - 1) * T.halfSeconds;
    var m = Math.floor(inHalf / T.halfSeconds * 45) + 1;
    if (world.half === 2) m += 45;
    return Math.min(m, 90);
  };

  MT.updateMatch = function updateMatch(world) {
    if (world.phase === 'play') {
      world.clockS += 1 / 60;
      var end = world.half * T.halfSeconds;
      if (world.clockS >= end) {
        if (world.half === 1) {
          world.half = 2;
          MT.setPhase(world, 'halftime');
          LP.sim.events.log(world, 'whistle', 'HALF TIME');
        } else {
          MT.setPhase(world, 'fulltime');
          LP.sim.events.log(world, 'whistle', 'FULL TIME');
        }
        return;
      }
    }
    if (world.phase === 'kickoff' && world.phaseT >= T.kickoffTicks) MT.setPhase(world, 'play');
    if (world.phase === 'goal' && world.phaseT >= T.goalTicks) {
      LP.sim.rules.kickoff(world, world.concededTeam);
    }
    if (world.phase === 'halftime' && world.phaseT >= T.halftimeTicks) {
      LP.sim.rules.kickoff(world, 1 - world.firstKickoff);
    }
  };

  // Full reset, same seed: a rematch replays deterministically from the start.
  MT.restartMatch = function restartMatch(world) {
    var seed = world.seed;
    var fresh = LP.sim.world.createWorld(seed, { botPolicy: world.botPolicy, phase: 'kickoff' });
    var keys = Object.keys(fresh);
    for (var i = 0; i < keys.length; i++) world[keys[i]] = fresh[keys[i]];
    world.firstKickoff = 0;
    LP.sim.rules.kickoff(world, 0);
  };
})();
