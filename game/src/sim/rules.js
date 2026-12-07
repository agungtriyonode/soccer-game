// TASK: goals and kickoffs. A goal is a loose ball crossing a goal line
// inside the mouth below the crossbar; the scorer is the team attacking
// that end. Kickoff resets the shape and gives the ball to a forward.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var R = LP.sim.rules = {};

  R.checkGoal = function checkGoal(world, crossed) {
    if (!crossed) return false;
    var scorer = crossed === 'goal-left' ? 1 : 0;
    world.score[scorer]++;
    world.stats.goals[scorer]++;
    world.goalFlash = { team: scorer, t: T.goalTicks };
    world.concededTeam = 1 - scorer;
    world.crowdExcite = 1;
    LP.sim.events.log(world, 'goal',
      'GOAL! ' + LP.core.TEAMS[scorer].short + ' ' + world.score[0] + '-' + world.score[1]);
    LP.sim.match.setPhase(world, 'goal');
    return true;
  };

  R.kickoff = function kickoff(world, team) {
    world.kickoffTeam = team;
    LP.sim.formation.resetPositions(world, team);
    LP.sim.chain.resetChain(world, 'kickoff');
    LP.sim.thirdman.clearThirdMan(world);
    LP.sim.match.setPhase(world, 'kickoff');
  };
})();
