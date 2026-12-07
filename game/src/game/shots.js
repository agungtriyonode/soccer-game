// TASK: the four screenshot scenes. Each builds a fixed, deterministic
// state from real sim objects (no fake pixels): the cover, the build-up,
// the lofted shot, and the goal. ?shot=name renders one frame and stops.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;

  function place(world, spots) {
    for (var id in spots) {
      var p = world.players[id];
      p.x = spots[id][0]; p.y = spots[id][1];
      p.vx = 0; p.vy = 0;
      p.dir = p.team === 0 ? 0 : Math.PI;
    }
  }
  function setClock(world, clockS, half, s0, s1) {
    world.clockS = clockS; world.half = half;
    world.score[0] = s0; world.score[1] = s1;
    world.phase = 'play'; world.phaseT = 30;
  }
  function ownBall(world, id) {
    var p = world.players[id];
    LP.sim.ball.giveTo(world, p);
    world.controlled = p;
  }

  LP.game.shots = {
    // 01-match: minute 34, 1-0, chain x3, third-man lane open, full pitch.
    '01-match': function (world) {
      setClock(world, 55, 1, 1, 0);
      place(world, { 0: [40, 230], 1: [250, 140], 2: [250, 320], 3: [430, 230], 4: [560, 200],
        5: [840, 230], 6: [330, 150], 7: [340, 330], 8: [480, 180], 9: [520, 290] });
      ownBall(world, 3);
      world.chain.level = 3; world.chain.timer = 200;
      world.chain.trail = [
        { x1: 250, y1: 140, x2: 430, y2: 230, tick: world.tick - 50 },
        { x1: 430, y1: 230, x2: 340, y2: 330, tick: world.tick - 90 }
      ];
      world.thirdMan.runnerId = 4; world.thirdMan.tx = 660; world.thirdMan.ty = 140;
      world.thirdMan.t = 100; world.players[4].thirdManT = 100;
      world.players[8].press = true;
    },
    // 02-build: three passes in, chain x4, two defenders pressing, one tired leg.
    '02-build': function (world) {
      setClock(world, 62, 1, 1, 1);
      place(world, { 0: [40, 230], 1: [260, 150], 2: [240, 340], 3: [400, 260], 4: [520, 180],
        5: [840, 230], 6: [420, 230], 7: [380, 300], 8: [470, 200], 9: [560, 300] });
      ownBall(world, 3);
      world.controlled = world.players[4];
      world.players[4].stamina = 22;
      world.chain.level = 4; world.chain.timer = 220;
      world.chain.trail = [
        { x1: 260, y1: 150, x2: 400, y2: 260, tick: world.tick - 20 },
        { x1: 400, y1: 260, x2: 240, y2: 340, tick: world.tick - 55 },
        { x1: 240, y1: 340, x2: 400, y2: 260, tick: world.tick - 85 }
      ];
      world.thirdMan.runnerId = 4; world.thirdMan.tx = 620; world.thirdMan.ty = 130;
      world.thirdMan.t = 110; world.players[4].thirdManT = 110;
      world.players[6].press = true;
      world.players[7].press = true;
    },
    // 03-shot: a lofted strike at its apex, the keeper diving, a man beaten.
    '03-shot': function (world) {
      setClock(world, 77.33, 2, 1, 1);
      place(world, { 0: [40, 230], 1: [300, 160], 2: [300, 320], 3: [560, 250], 4: [600, 240],
        5: [838, 205], 6: [700, 260], 7: [660, 320], 8: [640, 180], 9: [700, 290] });
      world.controlled = world.players[4];
      var b = world.ball;
      b.owner = null; b.x = 730; b.y = 200; b.z = 55; b.vz = 30; b.vx = 360; b.vy = -30;
      b.lastTouch = 0; b.intended = -1;
      b.trail = [
        { x: 600, y: 240, z: 10 }, { x: 640, y: 228, z: 30 }, { x: 680, y: 215, z: 48 },
        { x: 710, y: 206, z: 54 }
      ];
      world.shotFrom = { x: 600, y: 240, tick: world.tick - 10, vz: 300 };
      var k = world.players[5];
      k.diveT = 10; k.diveVx = 200; k.diveVy = -120;
      world.players[6].staggerT = 20;
      // The shooter mid-wind-up, so the charge meter shows under him.
      world.players[4].chargeT = 0.5;
    },
    // 04-goal: ball in the net, crowd up, GOAL! banner, 2-1 at 67 minutes.
    '04-goal': function (world) {
      setClock(world, 110, 2, 2, 1);
      place(world, { 0: [40, 230], 1: [300, 150], 2: [300, 320], 3: [500, 260], 4: [650, 230],
        5: [852, 262], 6: [760, 180], 7: [740, 320], 8: [680, 200], 9: [720, 300] });
      world.controlled = world.players[4];
      var b = world.ball;
      b.owner = null; b.x = 888; b.y = 228; b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
      b.trail.length = 0;
      world.phase = 'goal'; world.phaseT = 40;
      world.goalFlash = { team: 0, t: 120 };
      world.crowdExcite = 1;
    }
  };
})();
