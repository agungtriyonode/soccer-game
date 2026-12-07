// TASK: tuning constants for LAST PASS, and the LP namespace bootstrap.
// All numbers here are the single source of truth for sim and render.
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var LP = root.LP || (root.LP = {});
  LP.core = LP.core || {};
  LP.sim = LP.sim || {};
  LP.render = LP.render || {};
  LP.audio = LP.audio || {};
  LP.game = LP.game || {};

  // Canvas and pitch geometry (logical pitch units, rendered 1:1 at 960x540).
  LP.core.TUNING = {
    canvasW: 960, canvasH: 540,
    pitchW: 880, pitchH: 460, pitchX: 40, pitchY: 60,
    goalMouth: 120, crossbarZ: 60, goalDepth: 16,
    tickRate: 60,
    halfSeconds: 75, halftimeTicks: 240, goalTicks: 150, kickoffTicks: 60,
    playerRadius: 12, jogSpeed: 140, sprintSpeed: 200, ballCarryMul: 0.88,
    staminaMax: 100, staminaSprintDrain: 18, staminaJogGain: 10, staminaIdleGain: 18,
    staminaPressDrain: 8, staminaTackleCost: 10, staminaLow: 25, staminaLock: 0,
    staminaSprintUnlock: 35, staminaLowSpeedMul: 0.85, staminaLowSpreadDeg: 3,
    ballGroundDrag: 0.9, ballAirDrag: 0.25, ballGravity: 700,
    ballBounce: 0.45, boardBounce: 0.6,
    passBase: 200, passPerDist: 0.9, passMax: 560, passConeDeg: 35, passSpreadDeg: 2,
    pressSpreadDeg: 3, passMaxDist: 520,
    shotBase: 520, shotPerCharge: 300, shotMax: 820, shotChargeMax: 0.8,
    shotLoftAt: 0.5, shotLoftVzBase: 220, shotLoftVzPer: 120,
    shotSpreadBaseDeg: 7, shotSpreadMinDeg: 2,
    chainMax: 5, chainWindowTicks: 240, chainAccDeg: 1, chainPowerPct: 0.04,
    tackleRange: 26, tackleCooldown: 48, tackleBase: 0.45, tackleDoubleBonus: 0.15,
    tackleStaggerTicks: 24, pressRange: 70, pressSpeedMul: 1.1,
    keeperLateral: 170, keeperReactTicks: 10, keeperDiveSpeed: 340, keeperDiveTicks: 15,
    keeperReach: 26, keeperDiveReach: 34, keeperCatchSpeed: 700, keeperCatchZ: 48,
    keeperDeflect: 0.5, keeperHoldTicks: 48,
    stuckSpeed: 8, stuckTicks: 180,
    thirdManTicks: 120, thirdManSpeedMul: 1.15,
    aiShootDist: 230, aiPressDist: 40
  };

  // Team definitions: name, short tag, jersey, shorts, accent, attack direction (+1 = right).
  LP.core.TEAMS = [
    { name: 'AZURE', short: 'AZU', jersey: '#2563eb', jerseyDark: '#1d4ed8', shorts: '#f8fafc', accent: '#93c5fd', attack: 1 },
    { name: 'EMBER', short: 'EMB', jersey: '#ea580c', jerseyDark: '#c2410c', shorts: '#1f2937', accent: '#fdba74', attack: -1 }
  ];
})();
