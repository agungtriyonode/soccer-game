// TASK: pitch geometry helpers. Team 0 (AZURE) defends x=0 and attacks x=880;
// team 1 (EMBER) mirrors it. Goal mouth is centred on y=230.
(function () {
  'use strict';
  var LP = (typeof window !== 'undefined' ? window : globalThis).LP;
  var T = LP.core.TUNING;
  var P = LP.sim.pitch = {};

  P.goalCenterY = T.pitchH / 2;
  P.mouthTop = P.goalCenterY - T.goalMouth / 2;
  P.mouthBottom = P.goalCenterY + T.goalMouth / 2;
  P.isInMouth = function isInMouth(y) { return y >= P.mouthTop && y <= P.mouthBottom; };
  P.defendX = function defendX(team) { return team === 0 ? 0 : T.pitchW; };
  P.attackX = function attackX(team) { return team === 0 ? T.pitchW : 0; };
  P.attackDir = function attackDir(team) { return team === 0 ? 1 : -1; };
  P.clampInside = function clampInside(x, y, r) {
    return {
      x: Math.max(r, Math.min(T.pitchW - r, x)),
      y: Math.max(r, Math.min(T.pitchH - r, y))
    };
  };
})();
